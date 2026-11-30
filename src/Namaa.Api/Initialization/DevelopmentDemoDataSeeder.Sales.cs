using Microsoft.EntityFrameworkCore;
using Namaa.Application.Common.Authorization;
using Namaa.Application.CustomerContacts.Commands.AddCustomerContact;
using Namaa.Application.Customers.Commands.CreateCustomer;
using Namaa.Application.Customers.Commands.UpdateCustomer;
using Namaa.Application.Customers.Dtos;
using Namaa.Application.Quotations.Commands.AddQuotationItem;
using Namaa.Application.Quotations.Commands.AddQuotationPaymentTerm;
using Namaa.Application.Quotations.Commands.ApproveQuotation;
using Namaa.Application.Quotations.Commands.CancelQuotation;
using Namaa.Application.Quotations.Commands.CreateQuotation;
using Namaa.Application.Quotations.Commands.RejectQuotation;
using Namaa.Application.Quotations.Commands.SendQuotation;
using Namaa.Application.Quotations.Dtos;
using Namaa.Application.Roles.Commands.CreateRole;
using Namaa.Application.Services.Commands.CreateService;
using Namaa.Application.Services.Dtos;
using Namaa.Domain.Entities;

namespace Namaa.Api.Initialization;

public sealed partial class DevelopmentDemoDataSeeder
{
    private sealed partial class SeedRun
    {
        private static readonly string[] Cities = ["الرياض", "جدة", "الدمام", "المدينة المنورة", "أبها"];
        private static readonly string[] StaffNames =
        [
            "فيصل ناصر العتيبي", "نورة حمد القحطاني", "عبدالله صالح المطيري", "هدى محمد السبيعي",
            "تركي خالد الدوسري", "ريم فهد الحربي", "سلمان ماجد الغامدي", "أمل راشد الزهراني",
            "خالد يوسف الشمري", "لينا عادل المالكي", "زياد سعد البلوي", "سارة وليد العنزي",
            "عمر ياسر الشهري", "مها حمود الرشيدي", "علي جمال اليامي", "دانة بندر السهلي",
            "مازن إبراهيم العسيري", "أروى سامي القرني", "سعود أحمد العمري", "هند عبدالعزيز الحازمي",
            "راكان حسن الشهراني", "جود طارق المري", "ناصر منصور الزايدي", "غادة بدر الثقفي",
            "ياسر سليمان الزبيدي"
        ];

        private async Task<List<User>> SeedStaffAsync(string password)
        {
            if (await db.Users.AnyAsync(user =>
                    user.Email != null && user.Email.EndsWith("@" + EmailDomain), ct))
                throw new InvalidOperationException("The reserved demo user email domain is already in use.");

            string[] roles =
            [
                RoleNames.ProjectManager, RoleNames.Sales, RoleNames.Accountant,
                RoleNames.HR, RoleNames.Procurement, RoleNames.Employee
            ];
            var roleIds = new Dictionary<string, byte>(StringComparer.Ordinal);
            foreach (var role in roles)
            {
                var id = await db.Roles.Where(row => row.Name == role)
                    .Select(row => (byte?)row.Id).SingleOrDefaultAsync(ct);
                roleIds.Add(role, id ?? (await Send(new CreateRoleCommand(role, "صلاحية وظيفية في نماء"))).Id);
            }

            var staff = new List<User>();
            for (var i = 0; i < StaffNames.Length; i++)
            {
                var email = FormattableString.Invariant($"staff{i + 1:00}@{EmailDomain}");
                var user = User.Create(roleIds[roles[i % roles.Length]], StaffNames[i], email, null, hasher.Hash(password));
                if (i >= 22)
                    user.Deactivate();
                staff.Add(user);
            }

            db.Users.AddRange(staff);
            await db.SaveChangesAsync(ct);
            db.ChangeTracker.Clear();
            return staff;
        }

        private async Task<(List<CustomerDto>, List<ServiceDto>, List<QuotationDto>)> SeedSalesAsync()
        {
            string[] customerNames =
            [
                "آفاق المباني", "مدى السكن", "روافد الخدمات", "رؤية الأحياء", "منائر التعليم",
                "دار المرافئ", "سرايا الضيافة", "أروقة التجارة", "مرسى اللوجستيات", "أرض المرافق",
                "أطلس المستودعات", "نسق المجتمعات", "سدرة التطوير", "إيوان العقارية", "منابت الحدائق",
                "إشراق العيادات", "امتداد الطرق", "دروب الصناعة", "تلال المساكن", "شواطئ العمران"
            ];
            var customers = new List<CustomerDto>();
            for (var i = 0; i < customerNames.Length; i++)
            {
                var city = Cities[i % Cities.Length];
                var customer = await Send(new CreateCustomerCommand(Code("CUS", i), $"شركة {customerNames[i]} التجريبية"));
                customer = await Send(new UpdateCustomerCommand(customer.Id, customer.Name, customer.CustomerType,
                    FormattableString.Invariant($"customer{i + 1:00}@{EmailDomain}"), null,
                    "عنوان تجريبي للمراسلات", city, null, null, null, "عميل افتراضي لمشاريع البناء", customer.RowVersion));
                customers.Add(customer);

                for (var contact = 0; contact < 2; contact++)
                {
                    await Send(new AddCustomerContactCommand(customer.Id, StaffNames[(i + contact * 11) % StaffNames.Length],
                        FormattableString.Invariant($"contact{i + 1:00}.{contact + 1}@{EmailDomain}"),
                        null, contact == 0 ? "مدير العقود" : "منسق المشروع", contact == 0));
                }
                db.ChangeTracker.Clear();
            }

            string[] serviceNames =
            [
                "رفع مساحي", "تصميم معماري", "تصميم إنشائي", "إدارة موقع", "اختبار التربة",
                "إشراف هندسي", "أعمال الحفر", "صب الخرسانة", "عزل مائي", "تمديدات كهربائية",
                "تمديدات صحية", "تشطيبات داخلية", "تنسيق الحدائق", "اختبارات التشغيل", "إدارة التسليم"
            ];
            var services = new List<ServiceDto>();
            foreach (var (name, index) in serviceNames.Select((name, index) => (name, index)))
            {
                services.Add(await Send(new CreateServiceCommand(name, 1_800m + index * 425m,
                    "خدمات البناء التجريبية", "بند قابل للتسعير في عروض مشاريع البناء")));
            }

            var quotations = new List<QuotationDto>();
            for (var i = 0; i < 35; i++)
            {
                var customer = customers[i % customers.Count];
                var date = today.AddDays(-330 + i * 5);
                var quote = await Send(new CreateQuotationCommand(customer.Id, Code("QUO", i),
                    $"عرض تنفيذ أعمال البناء في {customer.City}", date, date.AddDays(60),
                    "تقدير تجريبي يشمل المواد والعمالة", "تخضع الدفعات لاعتماد المستخلصات"));
                var version = quote.RowVersion;
                for (var line = 0; line < (i < 30 ? 3 : 2); line++)
                {
                    var service = services[(i + line) % services.Count];
                    var quantity = 20 + i * 2 + line * 5;
                    var item = await Send(new AddQuotationItemCommand(quote.Id, service.Name,
                        quantity, service.DefaultPrice, 0, quantity * service.DefaultPrice * 0.15m, service.Id, version));
                    version = item.ParentRowVersion;
                }

                if (i < 5)
                {
                    var term = await Send(new AddQuotationPaymentTermCommand(
                        quote.Id, 30, null, "دفعة تعبئة الموقع", 10, null, version));
                    version = term.ParentRowVersion;
                }

                if (i < 32)
                {
                    quote = await Send(new SendQuotationCommand(quote.Id, date.AddDays(1), version));
                    if (i < 20)
                        quote = await Send(new ApproveQuotationCommand(quote.Id, date.AddDays(5), quote.RowVersion));
                    else if (i < 24)
                        quote = await Send(new RejectQuotationCommand(quote.Id, date.AddDays(7), quote.RowVersion));
                    else if (i < 27)
                        quote = await Send(new CancelQuotationCommand(quote.Id, quote.RowVersion));
                    else if (i < 30)
                        (await db.Quotations.FindAsync([quote.Id], ct))!.MarkAsExpired();
                }
                quotations.Add(quote);
                await db.SaveChangesAsync(ct);
                db.ChangeTracker.Clear();
            }

            return (customers, services, quotations);
        }
    }
}
