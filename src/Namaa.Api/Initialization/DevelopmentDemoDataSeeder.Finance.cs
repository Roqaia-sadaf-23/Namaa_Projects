using Namaa.Application.Accounts.Commands.CreateAccount;
using Namaa.Application.Branches.Commands.CreateBranch;
using Namaa.Application.CostCenters.Commands.CreateCostCenter;
using Namaa.Application.Expenses.Commands.CreateExpense;
using Namaa.Application.Invoices.Commands.AddInvoiceItem;
using Namaa.Application.Invoices.Commands.CancelInvoice;
using Namaa.Application.Invoices.Commands.CreateInvoice;
using Namaa.Application.Invoices.Commands.IssueInvoice;
using Namaa.Application.JournalEntries.Commands.AddJournalEntryLine;
using Namaa.Application.JournalEntries.Commands.CreateJournalEntry;
using Namaa.Application.JournalEntries.Commands.PostJournalEntry;
using Namaa.Application.Payments.Commands.CreatePayment;
using Namaa.Application.Payments.Commands.PostPayment;
using Namaa.Application.PaymentVouchers.Commands.AddPaymentVoucherAllocation;
using Namaa.Application.PaymentVouchers.Commands.CreatePaymentVoucher;
using Namaa.Application.PaymentVouchers.Commands.PostPaymentVoucher;
using Namaa.Application.PurchaseInvoices.Commands.AddPurchaseInvoiceItem;
using Namaa.Application.PurchaseInvoices.Commands.CancelPurchaseInvoice;
using Namaa.Application.PurchaseInvoices.Commands.CreatePurchaseInvoice;
using Namaa.Application.PurchaseInvoices.Commands.PostPurchaseInvoice;
using Namaa.Application.PurchaseInvoices.Dtos;
using Namaa.Application.Services.Dtos;
using Namaa.Application.Suppliers.Commands.CreateSupplier;
using Namaa.Application.Suppliers.Commands.UpdateSupplier;
using Namaa.Application.Suppliers.Dtos;
using Namaa.Domain.Entities;
using Namaa.Domain.Enums;

namespace Namaa.Api.Initialization;

public sealed partial class DevelopmentDemoDataSeeder
{
    private sealed partial class SeedRun
    {
        private async Task<(long[] Branches, long[] Centers, Dictionary<string, long> Accounts)> SeedAccountingSetupAsync()
        {
            var branches = new long[Cities.Length];
            var centers = new long[Cities.Length * 2];
            for (var i = 0; i < Cities.Length; i++)
            {
                var city = Cities[i];
                // The last branch also identifies this dataset version once the outer transaction commits.
                var address = i == Cities.Length - 1 ? CompletionAddress : $"مكتب المشاريع التجريبي في {city}";
                var branch = await Send(new CreateBranchCommand(Code("BR", i), $"فرع {city}", address, city));
                branches[i] = branch.Id;
                var center = await Send(new CreateCostCenterCommand(Code("CC", i * 2), $"تنفيذ المشاريع - {city}",
                    "متابعة تكاليف المشاريع الميدانية", null, branch.Id));
                centers[i * 2] = center.Id;
                centers[i * 2 + 1] = (await Send(new CreateCostCenterCommand(Code("CC", i * 2 + 1),
                    $"دعم المواقع - {city}", "النقل والمعدات والخدمات المساندة", center.Id, branch.Id))).Id;
            }

            (string Type, string Name, string[] Children)[] groups =
            [
                ("Asset", "الأصول", ["البنك", "ذمم العملاء", "ضريبة مدخلات", "المعدات", "المخزون"]),
                ("Liability", "الالتزامات", ["ذمم الموردين", "ضريبة مخرجات", "مستحقات المقاولين", "ضمانات محتجزة", "دفعات مقدمة من العملاء"]),
                ("Equity", "حقوق الملكية", ["رأس المال", "الأرباح المبقاة", "الاحتياطي العام", "احتياطي المشاريع", "نتيجة الفترة"]),
                ("Revenue", "الإيرادات", ["إيراد أعمال البناء", "إيراد الإشراف", "إيراد التصميم", "إيراد الصيانة", "إيراد خدمات الموقع"]),
                ("Expense", "المصروفات", ["تكلفة مواد ومقاولات", "نقل وتجهيز المواقع", "إيجار المعدات", "اختبارات الجودة", "مصروفات إدارية"])
            ];
            var accounts = new Dictionary<string, long>(StringComparer.Ordinal);
            var accountIndex = 0;
            foreach (var group in groups)
            {
                var root = await Send(new CreateAccountCommand(Code("AC", accountIndex++),
                    group.Name, group.Type, false, "حساب تجميعي", null));
                foreach (var name in group.Children)
                {
                    var child = await Send(new CreateAccountCommand(Code("AC", accountIndex++),
                        name, group.Type, true, "حساب ترحيل تجريبي", root.Id));
                    accounts.Add(name, child.Id);
                }
            }

            return (branches, centers, accounts);
        }

        private async Task<List<PurchaseInvoiceDto>> SeedProcurementAsync(List<Project> projects)
        {
            string[] suppliers =
            [
                "جسور الخرسانة", "مسار الحديد", "روافد المعدات", "دقة القياس", "أمواج الأنابيب",
                "حزم الإنارة", "وسائط العزل", "رمال التوريد", "رواد الرافعات", "ركائز العدد",
                "منارات الطاقة", "مسالك النقل", "أوتاد الأخشاب", "محاور الزجاج", "نطاق السلامة",
                "أبعاد التكييف", "حدود الأسوار", "مساحات الحجر", "قمم الخدمات", "منافذ التجهيز"
            ];
            var vendors = new List<SupplierDto>();
            for (var i = 0; i < suppliers.Length; i++)
            {
                var vendor = await Send(new CreateSupplierCommand(Code("SUP", i), $"مؤسسة {suppliers[i]} التجريبية"));
                vendors.Add(await Send(new UpdateSupplierCommand(vendor.Id, vendor.Name, null,
                    FormattableString.Invariant($"supplier{i + 1:00}@{EmailDomain}"), "مستودع تجريبي",
                    Cities[i % Cities.Length], null, null, "مورد افتراضي لقطاع الإنشاءات", vendor.RowVersion)));
            }

            (string Description, decimal UnitPrice)[] goods =
            [
                ("خرسانة جاهزة بالمتر المكعب", 290), ("توريد حديد التسليح بالطن", 2520),
                ("إيجار رافعة باليوم", 1450), ("فحص عينات مواد بالمختبر", 420),
                ("أنابيب تصريف بالمتر", 96), ("وحدات إنارة للموقع", 180),
                ("ألواح عزل حراري", 72), ("نقل ركام للموقع", 680)
            ];
            var posted = new List<PurchaseInvoiceDto>();
            for (var i = 0; i < 40; i++)
            {
                db.ChangeTracker.Clear();
                var project = projects[i % 10];
                var date = project.StartDate!.Value.AddDays(29 + i);
                var invoice = await Send(new CreatePurchaseInvoiceCommand(vendors[i % vendors.Count].Id,
                    Code("PUR", i), date, project.Id, Code("EXT", i), date.AddDays(30), "توريد تجريبي مع ضريبة القيمة المضافة"));
                var version = invoice.RowVersion;
                for (var line = 0; line < 3; line++)
                {
                    var good = goods[(i + line) % goods.Length];
                    var quantity = 4 + i % 9 + line;
                    var item = await Send(new AddPurchaseInvoiceItemCommand(invoice.Id, good.Description,
                        quantity, good.UnitPrice, 0, quantity * good.UnitPrice * 0.15m, null, version));
                    version = item.ParentRowVersion;
                }

                if (i < 35)
                    posted.Add(await Send(new PostPurchaseInvoiceCommand(invoice.Id, date.AddDays(1), version)));
                else if (i >= 38)
                    await Send(new CancelPurchaseInvoiceCommand(invoice.Id, version));
            }

            return posted;
        }

        private async Task SeedFinanceAsync(List<Project> projects, List<ServiceDto> services,
            long[] branches, long[] centers, Dictionary<string, long> accounts, List<PurchaseInvoiceDto> purchases)
        {
            var journalIndex = 0;
            for (var i = 0; i < 50; i++)
            {
                db.ChangeTracker.Clear();
                var project = projects[i % 10];
                var date = project.StartDate!.Value.AddDays(54 + i);
                var invoice = await Send(new CreateInvoiceCommand(Code("INV", i), date, date.AddDays(30),
                    project.Id, project.CustomerId, "مستخلص تجريبي للأعمال المنجزة"));
                var service = services[i % services.Count];
                var quantity = 8 + i % 5;
                var price = service.DefaultPrice + i * 75;
                var item = await Send(new AddInvoiceItemCommand(invoice.Id, service.Name, quantity,
                    price, 0, quantity * price * 0.15m, service.Id, invoice.RowVersion));
                if (i >= 45)
                {
                    if (i >= 48)
                        await Send(new CancelInvoiceCommand(invoice.Id, item.ParentRowVersion));
                    continue;
                }

                invoice = await Send(new IssueInvoiceCommand(invoice.Id, item.ParentRowVersion));
                if (i >= 35)
                    continue;

                var amount = i % 3 == 0 ? invoice.TotalAmount : decimal.Round(invoice.TotalAmount * 0.45m, 2);
                var paymentDate = date.AddDays(12 + i % 5);
                var payment = await Send(new CreatePaymentCommand(Code("PAY", i), paymentDate, PaymentMethod.BankTransfer,
                    amount, invoice.Id, project.CustomerId, Code("REC", i), "تحصيل مستخلص عبر حوالة بنكية"));
                await Send(new PostPaymentCommand(payment.Id, paymentDate, payment.RowVersion));

                // Posting a receipt records the payment. The existing invoice domain methods reflect its balance.
                var invoiceEntity = (await db.Invoices.FindAsync([invoice.Id], ct))!;
                if (amount == invoice.TotalAmount)
                    invoiceEntity.MarkAsPaid();
                else
                    invoiceEntity.MarkAsPartiallyPaid();
                await db.SaveChangesAsync(ct);

                if (i < 15)
                {
                    var branch = i % branches.Length;
                    var center = centers[branch * 2];
                    await JournalAsync(journalIndex++, date, "إثبات مستخلص عميل", nameof(Invoice), invoice.Id,
                        project.Id, branches[branch], center,
                        [(accounts["ذمم العملاء"], invoice.TotalAmount, 0), (accounts["إيراد أعمال البناء"], 0, invoice.SubTotal),
                         (accounts["ضريبة مخرجات"], 0, invoice.TaxAmount)]);
                    await JournalAsync(journalIndex++, paymentDate, "تحصيل مستخلص عميل", nameof(Payment), payment.Id,
                        project.Id, branches[branch], center,
                        [(accounts["البنك"], amount, 0), (accounts["ذمم العملاء"], 0, amount)]);
                }
            }

            string[] categories = ["نقل", "معدات", "سلامة", "اختبارات", "خدمات موقع"];
            string[] expenses = ["نقل عمال الموقع", "صيانة معدات خفيفة", "مستلزمات حماية شخصية", "اختبار جودة ميداني", "تجهيز مكتب الموقع"];
            for (var i = 0; i < 80; i++)
            {
                db.ChangeTracker.Clear();
                var project = projects[i % 10];
                var category = i % categories.Length;
                await Send(new CreateExpenseCommand(Code("EXP", i), project.StartDate!.Value.AddDays(9 + i),
                    categories[category], expenses[category], 150 + i * 31.75m, project.Id));
            }

            for (var i = 0; i < 30; i++)
            {
                db.ChangeTracker.Clear();
                var purchase = purchases[i];
                var date = purchase.IssueDate.AddDays(15 + i % 6);
                // One voucher per posted purchase, using the same supplier and project.
                var amount = i % 3 == 0 ? purchase.TotalAmount : decimal.Round(purchase.TotalAmount * 0.60m, 2);
                var voucher = await Send(new CreatePaymentVoucherCommand(Code("VCH", i), date, "BankTransfer",
                    amount, purchase.SupplierId, null, purchase.ProjectId, Code("TRF", i), "سداد دفعة لمورد مواد البناء"));
                var allocation = await Send(new AddPaymentVoucherAllocationCommand(voucher.Id, purchase.Id, amount, voucher.RowVersion));
                await Send(new PostPaymentVoucherCommand(voucher.Id, date, allocation.ParentRowVersion));

                if (i < 15)
                {
                    var branch = i % branches.Length;
                    var center = centers[branch * 2 + 1];
                    await JournalAsync(journalIndex++, purchase.IssueDate, "إثبات فاتورة مورد", nameof(PurchaseInvoice), purchase.Id,
                        purchase.ProjectId, branches[branch], center,
                        [(accounts["تكلفة مواد ومقاولات"], purchase.SubTotal, 0), (accounts["ضريبة مدخلات"], purchase.TaxAmount, 0),
                         (accounts["ذمم الموردين"], 0, purchase.TotalAmount)]);
                    await JournalAsync(journalIndex++, date, "سداد دفعة مورد", nameof(PaymentVoucher), voucher.Id,
                        purchase.ProjectId, branches[branch], center,
                        [(accounts["ذمم الموردين"], amount, 0), (accounts["البنك"], 0, amount)]);
                }
            }
        }

        private async Task JournalAsync(int index, DateTime date, string description, string sourceType, long sourceId,
            long? project, long branch, long center, (long Account, decimal Debit, decimal Credit)[] lines)
        {
            var journal = await Send(new CreateJournalEntryCommand(Code("JRN", index), date, description, sourceType, sourceId));
            var version = journal.RowVersion;
            foreach (var line in lines)
            {
                var added = await Send(new AddJournalEntryLineCommand(journal.Id, line.Account, line.Debit,
                    line.Credit, branch, center, project, description, version));
                version = added.ParentRowVersion;
            }

            await Send(new PostJournalEntryCommand(journal.Id, date, version));
        }
    }
}
