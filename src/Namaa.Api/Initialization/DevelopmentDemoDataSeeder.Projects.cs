using System.Text;
using Namaa.Application.Customers.Dtos;
using Namaa.Application.ProjectCorrespondences.Commands.CreateProjectCorrespondence;
using Namaa.Application.ProjectFiles.Commands.UploadProjectFile;
using Namaa.Application.ProjectMembers.Commands.AddProjectMember;
using Namaa.Application.Projects.Commands.CreateProject;
using Namaa.Application.ProjectStages.Commands.CreateProjectStage;
using Namaa.Application.ProjectStages.Commands.UpdateProjectStage;
using Namaa.Application.ProjectTasks.Commands.CreateProjectTask;
using Namaa.Application.Quotations.Dtos;
using Namaa.Domain.Entities;
using Namaa.Domain.Enums;

namespace Namaa.Api.Initialization;

public sealed partial class DevelopmentDemoDataSeeder
{
    private sealed partial class SeedRun
    {
        private static readonly string[] ProjectNames =
        [
            "مركز روافد للأعمال", "مجمع سكني في حي الواحة", "توسعة مرافق الخدمات", "تأهيل سوق الحي",
            "مبنى الفصول والمختبرات", "مركز خدمات الميناء", "تجديد مرافق الضيافة", "توسعة مجمع المعارض",
            "ساحة الشحن والتخزين", "شبكة تصريف مياه الأمطار", "مستودع مواد البناء", "تهيئة ساحات الحي",
            "مركز إدارة الصيانة", "تطوير الواجهة التجارية", "ممرات وحدائق المشاة"
        ];

        private static readonly string[] StageNames = ["تجهيز الموقع", "الأعمال الإنشائية", "التركيبات والتشطيبات", "الفحص والتسليم"];
        private static readonly string[] TaskNames =
        [
            "مراجعة المخططات والتصاريح", "الرفع المساحي وتحديد المحاور",
            "معاينة القواعد الخرسانية", "اختبار جودة المواد الإنشائية",
            "تنسيق مسارات الخدمات", "مراجعة عينات التشطيبات",
            "فحص أنظمة التشغيل", "إعداد محضر الاستلام"
        ];

        private async Task<List<Project>> SeedProjectsAsync(
            List<User> staff, List<CustomerDto> customers, List<QuotationDto> quotations)
        {
            var projects = new List<Project>();
            for (var i = 0; i < ProjectNames.Length; i++)
            {
                var customer = customers[i];
                var quote = quotations[i];
                var manager = staff[i % 4 * 6];
                var start = today.AddDays(i >= 13 ? 5 + i : -185 + i * 3);
                var duration = i switch
                {
                    0 => 155,
                    >= 6 and <= 9 => 150,
                    _ => 240
                };
                var end = start.AddDays(duration);
                var created = await Send(new CreateProjectCommand(customer.Id, Code("PRJ", i), ProjectNames[i],
                    decimal.Round(quote.TotalAmount * 1.10m, 2), quote.Id, manager.Id,
                    "مشروع تجريبي يتضمن إدارة الموقع والمشتريات ومتابعة المستخلصات", customer.City, start, end));

                var project = (await db.Projects.FindAsync([created.Id], ct))!;
                (await db.Quotations.FindAsync([quote.Id], ct))!.MarkAsConvertedToProject();
                projects.Add(project);

                var team = new List<User> { manager };
                for (var member = 0; member < (i < 5 ? 3 : 2); member++)
                    team.Add(staff[(i + member * 3) % 10 * 2 + 1]);

                foreach (var (user, position) in team.Select((user, position) => (user, position)))
                    await Send(new AddProjectMemberCommand(project.Id, user.Id, start.AddDays(-7),
                        position == 0 ? "مدير المشروع" : position == 1 ? "مهندس الموقع" : "منسق التنفيذ"));

                var progress = i switch
                {
                    0 => 82,
                    1 => 63,
                    2 => 45,
                    >= 3 and <= 5 => 40 + (i - 3) * 5,
                    >= 6 and <= 9 => 100,
                    12 => 28,
                    _ => 12
                };
                if (i >= 13)
                    progress = 0;

                for (var stage = 0; stage < StageNames.Length; stage++)
                {
                    var stageStart = start.AddDays(stage * duration / 4);
                    var stageEnd = start.AddDays((stage + 1) * duration / 4);
                    var stageProgress = Math.Clamp(progress * 4 - stage * 100, 0, 100);
                    var status = StageStatus(i, stageProgress);
                    var stageRecord = await Send(new CreateProjectStageCommand(project.Id, StageNames[stage], stage + 1,
                        status, "مرحلة من برنامج تنفيذ المشروع", stageStart, stageEnd));
                    if (stageProgress > 0)
                        await Send(new UpdateProjectStageCommand(project.Id, stageRecord.Id, StageNames[stage], stage + 1,
                            status, stageProgress, stageRecord.Description, stageStart, stageEnd));

                    long? parentId = null;
                    for (var task = 0; task < 2; task++)
                    {
                        var taskStart = stageStart.AddDays(task * 4);
                        var assignee = stageProgress > 0
                            ? team[(stage + task) % team.Count].Id
                            : (long?)null;
                        var createdTask = await Send(new CreateProjectTaskCommand(project.Id, TaskNames[stage * 2 + task],
                            task == 0 ? TaskPriority.High : TaskPriority.Medium, "متابعة ميدانية حسب خطة الجودة",
                            taskStart, stageEnd, assignee, parentId, stageRecord.Id, task == 0 ? "Technical" : "Administrative"));
                        parentId = createdTask.Id;
                        var taskRecord = (await db.ProjectTasks.FindAsync([createdTask.Id], ct))!;
                        var taskProgress = Math.Clamp(stageProgress * 2 - task * 100, 0, 100);
                        if (taskProgress == 100)
                            taskRecord.Complete(taskStart.AddDays(7));
                        else if (i is >= 10 and <= 12)
                            taskRecord.Cancel();
                        else if (taskProgress > 0)
                            taskRecord.Start(taskProgress);
                        await db.SaveChangesAsync(ct);
                    }
                }

                await SeedProjectDocumentsAsync(project, i, start);
                AdvanceProject(project, i, start, progress);
                await db.SaveChangesAsync(ct);
                generatedFileKeys.UnionWith(db.ChangeTracker.Entries<ProjectFile>()
                    .Select(file => file.Entity.StorageKey));
                db.ChangeTracker.Clear();
            }

            return projects;
        }

        private static string StageStatus(int index, int progress) => progress switch
        {
            100 => nameof(ProjectStatus.Completed),
            _ when index is >= 10 and <= 12 => nameof(ProjectStatus.Cancelled),
            > 0 when index is >= 3 and <= 5 => nameof(ProjectStatus.OnHold),
            > 0 => nameof(ProjectStatus.InProgress),
            _ => nameof(ProjectStatus.Planned)
        };

        private async Task SeedProjectDocumentsAsync(Project project, int index, DateTime start)
        {
            string[] subjects = ["اعتماد برنامج التنفيذ", "مراجعة خطة الجودة", "متابعة توريد مواد الموقع"];
            for (var i = 0; i < (index < 10 ? 3 : 2); i++)
            {
                await Send(new CreateProjectCorrespondenceCommand(project.Id, i == 1 ? "Incoming" : "Outgoing",
                    subjects[i], start.AddDays(-14 + i * 4),
                    FormattableString.Invariant($"{project.ProjectCode}-COR-{i + 1}"), "مراسلة تدريبية ضمن ملف المشروع"));
            }

            for (var i = 0; i < 2; i++)
            {
                var description = i == 0 ? "ملخص خطة الموقع" : "محضر تنسيق فريق التنفيذ";
                var bytes = Encoding.UTF8.GetBytes($"بيانات تدريبية لنماء\n{project.ProjectCode}\n{project.Name}\n{description}\n");
                await using var content = new MemoryStream(bytes, writable: false);
                await Send(new UploadProjectFileCommand(project.Id, content,
                    FormattableString.Invariant($"{project.ProjectCode}-{i + 1}.txt"), "text/plain", bytes.Length, description));
            }
        }

        private void AdvanceProject(Project project, int index, DateTime start, int progress)
        {
            if (index >= 13)
                return;

            project.ChangeStatus(ProjectStatus.InProgress, administratorId, "استلام الموقع وبدء التنفيذ", start);
            if (index is 10 or 11)
            {
                project.ChangeStatus(ProjectStatus.Cancelled, administratorId, "إلغاء النطاق بطلب العميل", start.AddDays(28));
            }
            else
            {
                project.ChangeStatus(ProjectStatus.OnHold, administratorId, "تعليق مؤقت لاعتماد المخططات", start.AddDays(18));
                project.ChangeStatus(ProjectStatus.InProgress, administratorId, "استئناف الأعمال بعد اعتماد المخططات", start.AddDays(32));
                if (index is >= 3 and <= 5)
                    project.ChangeStatus(ProjectStatus.OnHold, administratorId, "انتظار اعتماد تغيير نطاق الأعمال", start.AddDays(90));
                else if (index is >= 6 and <= 9)
                    project.Complete(today, administratorId, "اعتماد محضر التسليم النهائي");
                else if (index == 12)
                    project.ChangeStatus(ProjectStatus.Cancelled, administratorId, "إنهاء التعاقد بعد اعتماد التسوية", start.AddDays(65));
            }

            project.UpdateProgress(progress);
        }
    }
}
