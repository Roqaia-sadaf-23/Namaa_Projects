using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable
#pragma warning disable CA1825, CA1861 // EF-generated migration code.

namespace Namaa.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "dbo");

            migrationBuilder.CreateTable(
                name: "Accounts",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    AccountCode = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    AccountName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    ParentAccountId = table.Column<long>(type: "bigint", nullable: true),
                    AccountType = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false),
                    IsPostingAllowed = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Accounts", x => x.Id);
                    table.UniqueConstraint("UQ_Accounts_AccountCode", x => x.AccountCode);
                    table.CheckConstraint("CK_Accounts_AccountType", "(([AccountType]='Expense' OR [AccountType]='Revenue' OR [AccountType]='Equity' OR [AccountType]='Liability' OR [AccountType]='Asset'))");
                    table.CheckConstraint("CK_Accounts_Name_NotEmpty", "((len(ltrim(rtrim([AccountName])))>(0)))");
                    table.ForeignKey(
                        name: "FK_Accounts_ParentAccount",
                        column: x => x.ParentAccountId,
                        principalSchema: "dbo",
                        principalTable: "Accounts",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Branches",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BranchCode = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Address = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    City = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Branches", x => x.Id);
                    table.UniqueConstraint("UQ_Branches_BranchCode", x => x.BranchCode);
                    table.CheckConstraint("CK_Branches_Name", "((len(ltrim(rtrim([Name])))>(0)))");
                });

            migrationBuilder.CreateTable(
                name: "Customers",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerCode = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    CustomerType = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Company')"),
                    Email = table.Column<string>(type: "nvarchar(254)", maxLength: 254, nullable: true),
                    PhoneNumber = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    Address = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    City = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    TaxNumber = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: true),
                    CommercialRegister = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: true),
                    Source = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Customers", x => x.Id);
                    table.UniqueConstraint("UQ_Customers_Code", x => x.CustomerCode);
                    table.CheckConstraint("CK_Customers_Code_NotEmpty", "((len(ltrim(rtrim([CustomerCode])))>(0)))");
                    table.CheckConstraint("CK_Customers_Name_NotEmpty", "((len(ltrim(rtrim([Name])))>(0)))");
                    table.CheckConstraint("CK_Customers_Type", "(([CustomerType]='Company' OR [CustomerType]='Individual'))");
                });

            migrationBuilder.CreateTable(
                name: "Roles",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<byte>(type: "tinyint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Roles", x => x.Id);
                    table.UniqueConstraint("UQ_Roles_Name", x => x.Name);
                    table.CheckConstraint("CK_Roles_Name_NotEmpty", "((len(ltrim(rtrim([Name])))>(0)))");
                });

            migrationBuilder.CreateTable(
                name: "Services",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Category = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    DefaultPrice = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Services", x => x.Id);
                    table.CheckConstraint("CK_Services_DefaultPrice", "(([DefaultPrice]>=(0)))");
                });

            migrationBuilder.CreateTable(
                name: "Suppliers",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SupplierCode = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    PhoneNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: true),
                    Email = table.Column<string>(type: "nvarchar(254)", maxLength: 254, nullable: true),
                    Address = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    City = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    TaxNumber = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: true),
                    CommercialRegister = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Suppliers", x => x.Id);
                    table.UniqueConstraint("UQ_Suppliers_SupplierCode", x => x.SupplierCode);
                    table.CheckConstraint("CK_Suppliers_Name_NotEmpty", "((len(ltrim(rtrim([Name])))>(0)))");
                });

            migrationBuilder.CreateTable(
                name: "CostCenters",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CostCenterCode = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    ParentCostCenterId = table.Column<long>(type: "bigint", nullable: true),
                    BranchId = table.Column<long>(type: "bigint", nullable: true),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CostCenters", x => x.Id);
                    table.UniqueConstraint("UQ_CostCenters_Code", x => x.CostCenterCode);
                    table.ForeignKey(
                        name: "FK_CostCenters_Branches",
                        column: x => x.BranchId,
                        principalSchema: "dbo",
                        principalTable: "Branches",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_CostCenters_Parent",
                        column: x => x.ParentCostCenterId,
                        principalSchema: "dbo",
                        principalTable: "CostCenters",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "CustomerContacts",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerId = table.Column<long>(type: "bigint", nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    JobTitle = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Email = table.Column<string>(type: "nvarchar(254)", maxLength: 254, nullable: true),
                    PhoneNumber = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    IsPrimary = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((0))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CustomerContacts", x => x.Id);
                    table.CheckConstraint("CK_CustomerContacts_Contact", "(([Email] IS NOT NULL OR [PhoneNumber] IS NOT NULL))");
                    table.CheckConstraint("CK_CustomerContacts_Name_NotEmpty", "((len(ltrim(rtrim([FullName])))>(0)))");
                    table.ForeignKey(
                        name: "FK_CustomerContacts_Customers",
                        column: x => x.CustomerId,
                        principalSchema: "dbo",
                        principalTable: "Customers",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Users",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RoleId = table.Column<byte>(type: "tinyint", nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(254)", maxLength: 254, nullable: true),
                    PhoneNumber = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    PasswordHash = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((1))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                    table.CheckConstraint("CK_Users_Contact", "(([Email] IS NOT NULL OR [PhoneNumber] IS NOT NULL))");
                    table.CheckConstraint("CK_Users_FullName_NotEmpty", "((len(ltrim(rtrim([FullName])))>(0)))");
                    table.CheckConstraint("CK_Users_PasswordHash_NotEmpty", "((len(ltrim(rtrim([PasswordHash])))>(0)))");
                    table.ForeignKey(
                        name: "FK_Users_Roles",
                        column: x => x.RoleId,
                        principalSchema: "dbo",
                        principalTable: "Roles",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "AuditLogs",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<long>(type: "bigint", nullable: true),
                    Action = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: false),
                    EntityType = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: false),
                    EntityId = table.Column<long>(type: "bigint", nullable: true),
                    OldValues = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    NewValues = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IpAddress = table.Column<string>(type: "varchar(45)", unicode: false, maxLength: 45, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditLogs", x => x.Id);
                    table.CheckConstraint("CK_AuditLogs_Action", "((len(ltrim(rtrim([Action])))>(0)))");
                    table.CheckConstraint("CK_AuditLogs_EntityType", "((len(ltrim(rtrim([EntityType])))>(0)))");
                    table.CheckConstraint("CK_AuditLogs_Json", "((([OldValues] IS NULL OR isjson([OldValues])=(1)) AND ([NewValues] IS NULL OR isjson([NewValues])=(1))))");
                    table.ForeignKey(
                        name: "FK_AuditLogs_Users",
                        column: x => x.UserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "JournalEntries",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EntryNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    EntryDate = table.Column<DateTime>(type: "date", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Draft')"),
                    SourceType = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: true),
                    SourceId = table.Column<long>(type: "bigint", nullable: true),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    PostedByUserId = table.Column<long>(type: "bigint", nullable: true),
                    PostedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_JournalEntries", x => x.Id);
                    table.UniqueConstraint("UQ_JournalEntries_EntryNumber", x => x.EntryNumber);
                    table.CheckConstraint("CK_JournalEntries_Status", "(([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))");
                    table.ForeignKey(
                        name: "FK_JournalEntries_CreatedByUser",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_JournalEntries_PostedByUser",
                        column: x => x.PostedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Notifications",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Message = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    EntityType = table.Column<string>(type: "varchar(50)", unicode: false, maxLength: 50, nullable: true),
                    EntityId = table.Column<long>(type: "bigint", nullable: true),
                    IsRead = table.Column<bool>(type: "bit", nullable: false, defaultValueSql: "((0))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    ReadAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Notifications", x => x.Id);
                    table.CheckConstraint("CK_Notifications_Entity", "(([EntityType] IS NULL AND [EntityId] IS NULL OR [EntityType] IS NOT NULL AND [EntityId] IS NOT NULL))");
                    table.CheckConstraint("CK_Notifications_Message", "((len(ltrim(rtrim([Message])))>(0)))");
                    table.CheckConstraint("CK_Notifications_Read", "(([IsRead]=(0) AND [ReadAt] IS NULL OR [IsRead]=(1) AND [ReadAt] IS NOT NULL))");
                    table.CheckConstraint("CK_Notifications_Title", "((len(ltrim(rtrim([Title])))>(0)))");
                    table.ForeignKey(
                        name: "FK_Notifications_Users",
                        column: x => x.UserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Quotations",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerId = table.Column<long>(type: "bigint", nullable: false),
                    QuotationNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Draft')"),
                    IssueDate = table.Column<DateTime>(type: "date", nullable: false, defaultValueSql: "(CONVERT([date],sysutcdatetime()))"),
                    ValidUntil = table.Column<DateTime>(type: "date", nullable: true),
                    SubTotal = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    DiscountAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TaxAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TotalAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    Notes = table.Column<string>(type: "nvarchar(1500)", maxLength: 1500, nullable: true),
                    Terms = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    SentAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    ApprovedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RejectedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    ApprovedByUserId = table.Column<long>(type: "bigint", nullable: true),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Quotations", x => x.Id);
                    table.UniqueConstraint("UQ_Quotations_Number", x => x.QuotationNumber);
                    table.CheckConstraint("CK_Quotations_Amounts", "(([SubTotal]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[SubTotal] AND [TaxAmount]>=(0) AND [TotalAmount]=(([SubTotal]-[DiscountAmount])+[TaxAmount])))");
                    table.CheckConstraint("CK_Quotations_Number_NotEmpty", "((len(ltrim(rtrim([QuotationNumber])))>(0)))");
                    table.CheckConstraint("CK_Quotations_Status", "(([Status]='Cancelled' OR [Status]='ConvertedToProject' OR [Status]='Expired' OR [Status]='Rejected' OR [Status]='Approved' OR [Status]='Sent' OR [Status]='Draft'))");
                    table.CheckConstraint("CK_Quotations_StatusDates", "((([Status]<>'Sent' OR [SentAt] IS NOT NULL) AND ([Status]<>'Approved' OR [ApprovedAt] IS NOT NULL) AND ([Status]<>'Rejected' OR [RejectedAt] IS NOT NULL)))");
                    table.CheckConstraint("CK_Quotations_Title_NotEmpty", "((len(ltrim(rtrim([Title])))>(0)))");
                    table.CheckConstraint("CK_Quotations_Validity", "(([ValidUntil] IS NULL OR [ValidUntil]>=[IssueDate]))");
                    table.ForeignKey(
                        name: "FK_Quotations_ApprovedBy",
                        column: x => x.ApprovedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Quotations_CreatedBy",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Quotations_Customers",
                        column: x => x.CustomerId,
                        principalSchema: "dbo",
                        principalTable: "Customers",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "RefreshTokens",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    TokenHash = table.Column<string>(type: "char(64)", unicode: false, fixedLength: true, maxLength: 64, nullable: false),
                    ExpiresAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    RevokedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    ReplacedById = table.Column<long>(type: "bigint", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RefreshTokens", x => x.Id);
                    table.UniqueConstraint("UQ_RefreshTokens_TokenHash", x => x.TokenHash);
                    table.CheckConstraint("CK_RefreshTokens_Expiry", "(([ExpiresAt]>[CreatedAt]))");
                    table.CheckConstraint("CK_RefreshTokens_Revocation", "(([RevokedAt] IS NULL OR [RevokedAt]>=[CreatedAt]))");
                    table.ForeignKey(
                        name: "FK_RefreshTokens_ReplacedBy",
                        column: x => x.ReplacedById,
                        principalSchema: "dbo",
                        principalTable: "RefreshTokens",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_RefreshTokens_Users",
                        column: x => x.UserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Projects",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CustomerId = table.Column<long>(type: "bigint", nullable: false),
                    SourceQuotationId = table.Column<long>(type: "bigint", nullable: true),
                    ProjectManagerId = table.Column<long>(type: "bigint", nullable: true),
                    ProjectCode = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    Location = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    StartDate = table.Column<DateTime>(type: "date", nullable: true),
                    EndDate = table.Column<DateTime>(type: "date", nullable: true),
                    ActualCompletionDate = table.Column<DateTime>(type: "date", nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Planned')"),
                    ProgressPercentage = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false, defaultValueSql: "((0))"),
                    BudgetAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Projects", x => x.Id);
                    table.UniqueConstraint("UQ_Projects_Code", x => x.ProjectCode);
                    table.CheckConstraint("CK_Projects_Budget", "(([BudgetAmount]>=(0)))");
                    table.CheckConstraint("CK_Projects_Code_NotEmpty", "((len(ltrim(rtrim([ProjectCode])))>(0)))");
                    table.CheckConstraint("CK_Projects_Completion", "(([ActualCompletionDate] IS NULL OR [StartDate] IS NULL OR [ActualCompletionDate]>=[StartDate]))");
                    table.CheckConstraint("CK_Projects_Dates", "(([EndDate] IS NULL OR [StartDate] IS NULL OR [EndDate]>=[StartDate]))");
                    table.CheckConstraint("CK_Projects_Name_NotEmpty", "((len(ltrim(rtrim([Name])))>(0)))");
                    table.CheckConstraint("CK_Projects_Progress", "(([ProgressPercentage]>=(0) AND [ProgressPercentage]<=(100)))");
                    table.CheckConstraint("CK_Projects_Status", "(([Status]='Cancelled' OR [Status]='Completed' OR [Status]='OnHold' OR [Status]='InProgress' OR [Status]='Planned'))");
                    table.ForeignKey(
                        name: "FK_Projects_CreatedBy",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Projects_Customers",
                        column: x => x.CustomerId,
                        principalSchema: "dbo",
                        principalTable: "Customers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Projects_Manager",
                        column: x => x.ProjectManagerId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Projects_Quotations",
                        column: x => x.SourceQuotationId,
                        principalSchema: "dbo",
                        principalTable: "Quotations",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "QuotationItems",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    QuotationId = table.Column<long>(type: "bigint", nullable: false),
                    LineNumber = table.Column<short>(type: "smallint", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    DiscountAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TaxAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    LineTotal = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    ServiceId = table.Column<long>(type: "bigint", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QuotationItems", x => x.Id);
                    table.UniqueConstraint("UQ_QuotationItems_Line", x => new { x.QuotationId, x.LineNumber });
                    table.CheckConstraint("CK_QuotationItems_Amounts", "(([Quantity]>(0) AND [UnitPrice]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[Quantity]*[UnitPrice] AND [TaxAmount]>=(0) AND [LineTotal]=(([Quantity]*[UnitPrice]-[DiscountAmount])+[TaxAmount])))");
                    table.CheckConstraint("CK_QuotationItems_Description", "((len(ltrim(rtrim([Description])))>(0)))");
                    table.CheckConstraint("CK_QuotationItems_LineNumber", "(([LineNumber]>(0)))");
                    table.CheckConstraint("CK_QuotationItems_Quantity", "(([Quantity]>(0)))");
                    table.CheckConstraint("CK_QuotationItems_UnitPrice", "(([UnitPrice]>=(0)))");
                    table.ForeignKey(
                        name: "FK_QuotationItems_Quotations",
                        column: x => x.QuotationId,
                        principalSchema: "dbo",
                        principalTable: "Quotations",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_QuotationItems_Services",
                        column: x => x.ServiceId,
                        principalSchema: "dbo",
                        principalTable: "Services",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "QuotationPaymentTerms",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    QuotationId = table.Column<long>(type: "bigint", nullable: false),
                    InstallmentNumber = table.Column<short>(type: "smallint", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    Percentage = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: true),
                    Amount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: true),
                    DueAfterDays = table.Column<int>(type: "int", nullable: true),
                    DueDate = table.Column<DateTime>(type: "date", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QuotationPaymentTerms", x => x.Id);
                    table.CheckConstraint("CK_QuotationPaymentTerms_Amount", "(([Amount] IS NULL OR [Amount]>=(0)))");
                    table.CheckConstraint("CK_QuotationPaymentTerms_DueAfterDays", "(([DueAfterDays] IS NULL OR [DueAfterDays]>=(0)))");
                    table.CheckConstraint("CK_QuotationPaymentTerms_InstallmentNumber", "(([InstallmentNumber]>(0)))");
                    table.CheckConstraint("CK_QuotationPaymentTerms_Percentage", "(([Percentage] IS NULL OR [Percentage]>=(0) AND [Percentage]<=(100)))");
                    table.CheckConstraint("CK_QuotationPaymentTerms_Value", "(([Percentage] IS NOT NULL OR [Amount] IS NOT NULL))");
                    table.ForeignKey(
                        name: "FK_QuotationPaymentTerms_Quotations",
                        column: x => x.QuotationId,
                        principalSchema: "dbo",
                        principalTable: "Quotations",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Expenses",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: true),
                    ExpenseNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    ExpenseDate = table.Column<DateTime>(type: "date", nullable: false, defaultValueSql: "(CONVERT([date],sysutcdatetime()))"),
                    Category = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Expenses", x => x.Id);
                    table.UniqueConstraint("UQ_Expenses_Number", x => x.ExpenseNumber);
                    table.CheckConstraint("CK_Expenses_Amount", "(([Amount]>(0)))");
                    table.CheckConstraint("CK_Expenses_Category_NotEmpty", "((len(ltrim(rtrim([Category])))>(0)))");
                    table.CheckConstraint("CK_Expenses_Description_NotEmpty", "((len(ltrim(rtrim([Description])))>(0)))");
                    table.CheckConstraint("CK_Expenses_Number_NotEmpty", "((len(ltrim(rtrim([ExpenseNumber])))>(0)))");
                    table.ForeignKey(
                        name: "FK_Expenses_CreatedBy",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Expenses_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Invoices",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: true),
                    InvoiceNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Draft')"),
                    IssueDate = table.Column<DateTime>(type: "date", nullable: false, defaultValueSql: "(CONVERT([date],sysutcdatetime()))"),
                    DueDate = table.Column<DateTime>(type: "date", nullable: true),
                    SubTotal = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    DiscountAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TaxAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TotalAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false),
                    CustomerId = table.Column<long>(type: "bigint", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Invoices", x => x.Id);
                    table.UniqueConstraint("UQ_Invoices_Number", x => x.InvoiceNumber);
                    table.CheckConstraint("CK_Invoices_Amounts", "(([SubTotal]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[SubTotal] AND [TaxAmount]>=(0) AND [TotalAmount]=(([SubTotal]-[DiscountAmount])+[TaxAmount])))");
                    table.CheckConstraint("CK_Invoices_Dates", "(([DueDate] IS NULL OR [DueDate]>=[IssueDate]))");
                    table.CheckConstraint("CK_Invoices_Number_NotEmpty", "((len(ltrim(rtrim([InvoiceNumber])))>(0)))");
                    table.CheckConstraint("CK_Invoices_Status", "(([Status]='Cancelled' OR [Status]='Paid' OR [Status]='PartiallyPaid' OR [Status]='Issued' OR [Status]='Draft'))");
                    table.ForeignKey(
                        name: "FK_Invoices_CreatedBy",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Invoices_Customers",
                        column: x => x.CustomerId,
                        principalSchema: "dbo",
                        principalTable: "Customers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Invoices_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "JournalEntryLines",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    JournalEntryId = table.Column<long>(type: "bigint", nullable: false),
                    LineNumber = table.Column<short>(type: "smallint", nullable: false),
                    AccountId = table.Column<long>(type: "bigint", nullable: false),
                    BranchId = table.Column<long>(type: "bigint", nullable: true),
                    CostCenterId = table.Column<long>(type: "bigint", nullable: true),
                    ProjectId = table.Column<long>(type: "bigint", nullable: true),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    Debit = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    Credit = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_JournalEntryLines", x => x.Id);
                    table.CheckConstraint("CK_JournalEntryLines_DebitCredit", "(([Debit]>(0) AND [Credit]=(0) OR [Credit]>(0) AND [Debit]=(0)))");
                    table.ForeignKey(
                        name: "FK_JournalEntryLines_Accounts",
                        column: x => x.AccountId,
                        principalSchema: "dbo",
                        principalTable: "Accounts",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_JournalEntryLines_Branches",
                        column: x => x.BranchId,
                        principalSchema: "dbo",
                        principalTable: "Branches",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_JournalEntryLines_CostCenters",
                        column: x => x.CostCenterId,
                        principalSchema: "dbo",
                        principalTable: "CostCenters",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_JournalEntryLines_JournalEntries",
                        column: x => x.JournalEntryId,
                        principalSchema: "dbo",
                        principalTable: "JournalEntries",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_JournalEntryLines_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "PaymentVouchers",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    VoucherNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    SupplierId = table.Column<long>(type: "bigint", nullable: true),
                    BeneficiaryName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    ProjectId = table.Column<long>(type: "bigint", nullable: true),
                    VoucherDate = table.Column<DateTime>(type: "date", nullable: false),
                    PaymentMethod = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    ReferenceNumber = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Draft')"),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    PaidByUserId = table.Column<long>(type: "bigint", nullable: false),
                    PostedByUserId = table.Column<long>(type: "bigint", nullable: true),
                    PostedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PaymentVouchers", x => x.Id);
                    table.UniqueConstraint("UQ_PaymentVouchers_Number", x => x.VoucherNumber);
                    table.CheckConstraint("CK_PaymentVouchers_Amount", "(([Amount]>(0)))");
                    table.CheckConstraint("CK_PaymentVouchers_Beneficiary", "(([SupplierId] IS NOT NULL OR [BeneficiaryName] IS NOT NULL))");
                    table.CheckConstraint("CK_PaymentVouchers_Method", "(([PaymentMethod]='Other' OR [PaymentMethod]='Cheque' OR [PaymentMethod]='Card' OR [PaymentMethod]='BankTransfer' OR [PaymentMethod]='Cash'))");
                    table.CheckConstraint("CK_PaymentVouchers_Status", "(([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))");
                    table.ForeignKey(
                        name: "FK_PaymentVouchers_PaidByUser",
                        column: x => x.PaidByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PaymentVouchers_PostedByUser",
                        column: x => x.PostedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PaymentVouchers_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PaymentVouchers_Suppliers",
                        column: x => x.SupplierId,
                        principalSchema: "dbo",
                        principalTable: "Suppliers",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectCorrespondences",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: false),
                    CorrespondenceType = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false),
                    Subject = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    ReferenceNumber = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    CorrespondenceDate = table.Column<DateTime>(type: "date", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectCorrespondences", x => x.Id);
                    table.CheckConstraint("CK_ProjectCorrespondences_Type", "(([CorrespondenceType]='Outgoing' OR [CorrespondenceType]='Incoming'))");
                    table.ForeignKey(
                        name: "FK_ProjectCorrespondences_Project",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectCorrespondences_User",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectFiles",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: false),
                    UploadedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    FileName = table.Column<string>(type: "nvarchar(260)", maxLength: 260, nullable: false),
                    StorageKey = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    ContentType = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    FileSizeBytes = table.Column<long>(type: "bigint", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    UploadedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectFiles", x => x.Id);
                    table.UniqueConstraint("UQ_ProjectFiles_StorageKey", x => x.StorageKey);
                    table.CheckConstraint("CK_ProjectFiles_FileName", "((len(ltrim(rtrim([FileName])))>(0)))");
                    table.CheckConstraint("CK_ProjectFiles_Size", "(([FileSizeBytes]>(0)))");
                    table.CheckConstraint("CK_ProjectFiles_StorageKey", "((len(ltrim(rtrim([StorageKey])))>(0)))");
                    table.ForeignKey(
                        name: "FK_ProjectFiles_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectFiles_UploadedBy",
                        column: x => x.UploadedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectMembers",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: false),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    ProjectRole = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    JoinedAt = table.Column<DateTime>(type: "date", nullable: false, defaultValueSql: "(CONVERT([date],sysutcdatetime()))"),
                    LeftAt = table.Column<DateTime>(type: "date", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectMembers", x => x.Id);
                    table.UniqueConstraint("UQ_ProjectMembers_Project_User", x => new { x.ProjectId, x.UserId });
                    table.CheckConstraint("CK_ProjectMembers_Dates", "(([LeftAt] IS NULL OR [LeftAt]>=[JoinedAt]))");
                    table.ForeignKey(
                        name: "FK_ProjectMembers_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectMembers_Users",
                        column: x => x.UserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectStages",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    StageOrder = table.Column<int>(type: "int", nullable: false),
                    StartDate = table.Column<DateTime>(type: "date", nullable: true),
                    EndDate = table.Column<DateTime>(type: "date", nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false),
                    ProgressPercentage = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false, defaultValueSql: "((0))"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectStages", x => x.Id);
                    table.CheckConstraint("CK_ProjectStages_Progress", "(([ProgressPercentage]>=(0) AND [ProgressPercentage]<=(100)))");
                    table.ForeignKey(
                        name: "FK_ProjectStages_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectStatusHistory",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: false),
                    OldStatus = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: true),
                    NewStatus = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false),
                    Reason = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    ChangedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    ChangedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectStatusHistory", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectStatusHistory_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectStatusHistory_Users",
                        column: x => x.ChangedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "PurchaseInvoices",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SupplierId = table.Column<long>(type: "bigint", nullable: false),
                    ProjectId = table.Column<long>(type: "bigint", nullable: true),
                    PurchaseInvoiceNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    SupplierInvoiceNumber = table.Column<string>(type: "varchar(100)", unicode: false, maxLength: 100, nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Draft')"),
                    IssueDate = table.Column<DateTime>(type: "date", nullable: false),
                    DueDate = table.Column<DateTime>(type: "date", nullable: true),
                    SubTotal = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    DiscountAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TaxAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TotalAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    Notes = table.Column<string>(type: "nvarchar(1500)", maxLength: 1500, nullable: true),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    PostedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    PostedByUserId = table.Column<long>(type: "bigint", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PurchaseInvoices", x => x.Id);
                    table.UniqueConstraint("UQ_PurchaseInvoices_Number", x => x.PurchaseInvoiceNumber);
                    table.CheckConstraint("CK_PurchaseInvoices_Amounts", "(([SubTotal]>=(0) AND [DiscountAmount]>=(0) AND [TaxAmount]>=(0) AND [TotalAmount]>=(0)))");
                    table.CheckConstraint("CK_PurchaseInvoices_Dates", "(([DueDate] IS NULL OR [DueDate]>=[IssueDate]))");
                    table.CheckConstraint("CK_PurchaseInvoices_Status", "(([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))");
                    table.ForeignKey(
                        name: "FK_PurchaseInvoices_CreatedByUser",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PurchaseInvoices_PostedByUser",
                        column: x => x.PostedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PurchaseInvoices_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PurchaseInvoices_Suppliers",
                        column: x => x.SupplierId,
                        principalSchema: "dbo",
                        principalTable: "Suppliers",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "InvoiceItems",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    InvoiceId = table.Column<long>(type: "bigint", nullable: false),
                    LineNumber = table.Column<short>(type: "smallint", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    DiscountAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TaxAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    LineTotal = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    ServiceId = table.Column<long>(type: "bigint", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InvoiceItems", x => x.Id);
                    table.UniqueConstraint("UQ_InvoiceItems_Line", x => new { x.InvoiceId, x.LineNumber });
                    table.CheckConstraint("CK_InvoiceItems_Amounts", "(([Quantity]>(0) AND [UnitPrice]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[Quantity]*[UnitPrice] AND [TaxAmount]>=(0) AND [LineTotal]=(([Quantity]*[UnitPrice]-[DiscountAmount])+[TaxAmount])))");
                    table.CheckConstraint("CK_InvoiceItems_Description", "((len(ltrim(rtrim([Description])))>(0)))");
                    table.CheckConstraint("CK_InvoiceItems_LineNumber", "(([LineNumber]>(0)))");
                    table.ForeignKey(
                        name: "FK_InvoiceItems_Invoices",
                        column: x => x.InvoiceId,
                        principalSchema: "dbo",
                        principalTable: "Invoices",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_InvoiceItems_Services",
                        column: x => x.ServiceId,
                        principalSchema: "dbo",
                        principalTable: "Services",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Payments",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    InvoiceId = table.Column<long>(type: "bigint", nullable: true),
                    PaymentNumber = table.Column<string>(type: "varchar(30)", unicode: false, maxLength: 30, nullable: false),
                    PaymentDate = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    PaymentMethod = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    ReferenceNumber = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    ReceivedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false),
                    CustomerId = table.Column<long>(type: "bigint", nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('Draft')"),
                    PostedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    PostedByUserId = table.Column<long>(type: "bigint", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Payments", x => x.Id);
                    table.UniqueConstraint("UQ_Payments_Number", x => x.PaymentNumber);
                    table.CheckConstraint("CK_Payments_Amount", "(([Amount]>(0)))");
                    table.CheckConstraint("CK_Payments_Method", "(([PaymentMethod]='Other' OR [PaymentMethod]='BankTransfer' OR [PaymentMethod]='Card' OR [PaymentMethod]='Cash'))");
                    table.CheckConstraint("CK_Payments_Number_NotEmpty", "((len(ltrim(rtrim([PaymentNumber])))>(0)))");
                    table.CheckConstraint("CK_Payments_Status", "(([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))");
                    table.ForeignKey(
                        name: "FK_Payments_Customers",
                        column: x => x.CustomerId,
                        principalSchema: "dbo",
                        principalTable: "Customers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Payments_Invoices",
                        column: x => x.InvoiceId,
                        principalSchema: "dbo",
                        principalTable: "Invoices",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Payments_PostedByUser",
                        column: x => x.PostedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Payments_ReceivedBy",
                        column: x => x.ReceivedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "ProjectTasks",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<long>(type: "bigint", nullable: false),
                    ParentTaskId = table.Column<long>(type: "bigint", nullable: true),
                    AssignedToUserId = table.Column<long>(type: "bigint", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: false, defaultValueSql: "('ToDo')"),
                    Priority = table.Column<string>(type: "varchar(10)", unicode: false, maxLength: 10, nullable: false, defaultValueSql: "('Medium')"),
                    StartDate = table.Column<DateTime>(type: "date", nullable: true),
                    DueDate = table.Column<DateTime>(type: "date", nullable: true),
                    CompletedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    ProgressPercentage = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false, defaultValueSql: "((0))"),
                    CreatedByUserId = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysutcdatetime())"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "timestamp", rowVersion: true, nullable: false),
                    StageId = table.Column<long>(type: "bigint", nullable: true),
                    TaskType = table.Column<string>(type: "varchar(20)", unicode: false, maxLength: 20, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectTasks", x => x.Id);
                    table.CheckConstraint("CK_ProjectTasks_Completion", "(([Status]='Completed' AND [CompletedAt] IS NOT NULL AND [ProgressPercentage]=(100) OR [Status]<>'Completed' AND [CompletedAt] IS NULL))");
                    table.CheckConstraint("CK_ProjectTasks_Dates", "(([DueDate] IS NULL OR [StartDate] IS NULL OR [DueDate]>=[StartDate]))");
                    table.CheckConstraint("CK_ProjectTasks_Priority", "(([Priority]='Urgent' OR [Priority]='High' OR [Priority]='Medium' OR [Priority]='Low'))");
                    table.CheckConstraint("CK_ProjectTasks_Progress", "(([ProgressPercentage]>=(0) AND [ProgressPercentage]<=(100)))");
                    table.CheckConstraint("CK_ProjectTasks_Status", "(([Status]='Cancelled' OR [Status]='Completed' OR [Status]='InProgress' OR [Status]='ToDo'))");
                    table.CheckConstraint("CK_ProjectTasks_TaskType", "(([TaskType] IS NULL OR ([TaskType]='Administrative' OR [TaskType]='Technical')))");
                    table.CheckConstraint("CK_ProjectTasks_Title_NotEmpty", "((len(ltrim(rtrim([Title])))>(0)))");
                    table.ForeignKey(
                        name: "FK_ProjectTasks_AssignedTo",
                        column: x => x.AssignedToUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectTasks_CreatedBy",
                        column: x => x.CreatedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectTasks_Parent",
                        column: x => x.ParentTaskId,
                        principalSchema: "dbo",
                        principalTable: "ProjectTasks",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectTasks_ProjectStages",
                        column: x => x.StageId,
                        principalSchema: "dbo",
                        principalTable: "ProjectStages",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_ProjectTasks_Projects",
                        column: x => x.ProjectId,
                        principalSchema: "dbo",
                        principalTable: "Projects",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "PaymentVoucherAllocations",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PaymentVoucherId = table.Column<long>(type: "bigint", nullable: false),
                    PurchaseInvoiceId = table.Column<long>(type: "bigint", nullable: false),
                    AllocatedAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2(0)", nullable: false, defaultValueSql: "(sysdatetime())")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PaymentVoucherAllocations", x => x.Id);
                    table.CheckConstraint("CK_PaymentVoucherAllocations_Amount", "(([AllocatedAmount]>(0)))");
                    table.ForeignKey(
                        name: "FK_PaymentVoucherAllocations_Invoice",
                        column: x => x.PurchaseInvoiceId,
                        principalSchema: "dbo",
                        principalTable: "PurchaseInvoices",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PaymentVoucherAllocations_Voucher",
                        column: x => x.PaymentVoucherId,
                        principalSchema: "dbo",
                        principalTable: "PaymentVouchers",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "PurchaseInvoiceItems",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PurchaseInvoiceId = table.Column<long>(type: "bigint", nullable: false),
                    LineNumber = table.Column<short>(type: "smallint", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false),
                    DiscountAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    TaxAmount = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false, defaultValueSql: "((0))"),
                    LineTotal = table.Column<decimal>(type: "decimal(19,4)", precision: 19, scale: 4, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PurchaseInvoiceItems", x => x.Id);
                    table.CheckConstraint("CK_PurchaseInvoiceItems_Amounts", "(([DiscountAmount]>=(0) AND [TaxAmount]>=(0) AND [LineTotal]>=(0)))");
                    table.CheckConstraint("CK_PurchaseInvoiceItems_Quantity", "(([Quantity]>(0)))");
                    table.CheckConstraint("CK_PurchaseInvoiceItems_UnitPrice", "(([UnitPrice]>=(0)))");
                    table.ForeignKey(
                        name: "FK_PurchaseInvoiceItems_PurchaseInvoices",
                        column: x => x.PurchaseInvoiceId,
                        principalSchema: "dbo",
                        principalTable: "PurchaseInvoices",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_Accounts_ParentAccountId",
                schema: "dbo",
                table: "Accounts",
                column: "ParentAccountId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditLogs_Entity",
                schema: "dbo",
                table: "AuditLogs",
                columns: new[] { "EntityType", "EntityId", "CreatedAt" },
                descending: new[] { false, false, true })
                .Annotation("SqlServer:Include", new[] { "UserId", "Action" });

            migrationBuilder.CreateIndex(
                name: "IX_AuditLogs_User_Date",
                schema: "dbo",
                table: "AuditLogs",
                columns: new[] { "UserId", "CreatedAt" },
                descending: new[] { false, true },
                filter: "[UserId] IS NOT NULL")
                .Annotation("SqlServer:Include", new[] { "Action", "EntityType", "EntityId" });

            migrationBuilder.CreateIndex(
                name: "IX_CostCenters_BranchId",
                schema: "dbo",
                table: "CostCenters",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_CostCenters_ParentCostCenterId",
                schema: "dbo",
                table: "CostCenters",
                column: "ParentCostCenterId");

            migrationBuilder.CreateIndex(
                name: "IX_CustomerContacts_Customer",
                schema: "dbo",
                table: "CustomerContacts",
                columns: new[] { "CustomerId", "IsPrimary" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "FullName", "JobTitle", "Email", "PhoneNumber" });

            migrationBuilder.CreateIndex(
                name: "UX_CustomerContacts_OnePrimary",
                schema: "dbo",
                table: "CustomerContacts",
                column: "CustomerId",
                unique: true,
                filter: "[IsPrimary]=(1)");

            migrationBuilder.CreateIndex(
                name: "IX_Customers_Name_Active",
                schema: "dbo",
                table: "Customers",
                columns: new[] { "Name", "IsActive" })
                .Annotation("SqlServer:Include", new[] { "CustomerCode", "Email", "PhoneNumber" });

            migrationBuilder.CreateIndex(
                name: "IX_Expenses_CreatedByUserId",
                schema: "dbo",
                table: "Expenses",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Expenses_Project_Date",
                schema: "dbo",
                table: "Expenses",
                columns: new[] { "ProjectId", "ExpenseDate" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "ExpenseNumber", "Category", "Description", "Amount" });

            migrationBuilder.CreateIndex(
                name: "IX_InvoiceItems_Invoice",
                schema: "dbo",
                table: "InvoiceItems",
                columns: new[] { "InvoiceId", "LineNumber" })
                .Annotation("SqlServer:Include", new[] { "Description", "Quantity", "UnitPrice", "LineTotal" });

            migrationBuilder.CreateIndex(
                name: "IX_InvoiceItems_ServiceId",
                schema: "dbo",
                table: "InvoiceItems",
                column: "ServiceId");

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_CreatedByUserId",
                schema: "dbo",
                table: "Invoices",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_CustomerId",
                schema: "dbo",
                table: "Invoices",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_Project_Date",
                schema: "dbo",
                table: "Invoices",
                columns: new[] { "ProjectId", "IssueDate" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "InvoiceNumber", "Status", "DueDate", "TotalAmount" });

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_Status_DueDate",
                schema: "dbo",
                table: "Invoices",
                columns: new[] { "Status", "DueDate" })
                .Annotation("SqlServer:Include", new[] { "ProjectId", "InvoiceNumber", "IssueDate", "TotalAmount" });

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntries_CreatedByUserId",
                schema: "dbo",
                table: "JournalEntries",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntries_PostedByUserId",
                schema: "dbo",
                table: "JournalEntries",
                column: "PostedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntryLines_AccountId",
                schema: "dbo",
                table: "JournalEntryLines",
                column: "AccountId");

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntryLines_BranchId",
                schema: "dbo",
                table: "JournalEntryLines",
                column: "BranchId");

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntryLines_CostCenterId",
                schema: "dbo",
                table: "JournalEntryLines",
                column: "CostCenterId");

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntryLines_ProjectId",
                schema: "dbo",
                table: "JournalEntryLines",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "UX_JournalEntryLines_Entry_Line",
                schema: "dbo",
                table: "JournalEntryLines",
                columns: new[] { "JournalEntryId", "LineNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_User_Unread",
                schema: "dbo",
                table: "Notifications",
                columns: new[] { "UserId", "IsRead", "CreatedAt" },
                descending: new[] { false, false, true })
                .Annotation("SqlServer:Include", new[] { "Title", "EntityType", "EntityId", "ReadAt" });

            migrationBuilder.CreateIndex(
                name: "IX_Payments_CustomerId",
                schema: "dbo",
                table: "Payments",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Payments_Date",
                schema: "dbo",
                table: "Payments",
                column: "PaymentDate",
                descending: new bool[0])
                .Annotation("SqlServer:Include", new[] { "InvoiceId", "PaymentNumber", "PaymentMethod", "Amount" });

            migrationBuilder.CreateIndex(
                name: "IX_Payments_Invoice_Date",
                schema: "dbo",
                table: "Payments",
                columns: new[] { "InvoiceId", "PaymentDate" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "PaymentNumber", "PaymentMethod", "Amount", "ReferenceNumber" });

            migrationBuilder.CreateIndex(
                name: "IX_Payments_PostedByUserId",
                schema: "dbo",
                table: "Payments",
                column: "PostedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Payments_ReceivedByUserId",
                schema: "dbo",
                table: "Payments",
                column: "ReceivedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentVoucherAllocations_PurchaseInvoiceId",
                schema: "dbo",
                table: "PaymentVoucherAllocations",
                column: "PurchaseInvoiceId");

            migrationBuilder.CreateIndex(
                name: "UX_PaymentVoucherAllocations_Voucher_Invoice",
                schema: "dbo",
                table: "PaymentVoucherAllocations",
                columns: new[] { "PaymentVoucherId", "PurchaseInvoiceId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PaymentVouchers_PaidByUserId",
                schema: "dbo",
                table: "PaymentVouchers",
                column: "PaidByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentVouchers_PostedByUserId",
                schema: "dbo",
                table: "PaymentVouchers",
                column: "PostedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentVouchers_ProjectId",
                schema: "dbo",
                table: "PaymentVouchers",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentVouchers_SupplierId",
                schema: "dbo",
                table: "PaymentVouchers",
                column: "SupplierId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCorrespondences_CreatedByUserId",
                schema: "dbo",
                table: "ProjectCorrespondences",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectCorrespondences_ProjectId",
                schema: "dbo",
                table: "ProjectCorrespondences",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectFiles_Project_UploadedAt",
                schema: "dbo",
                table: "ProjectFiles",
                columns: new[] { "ProjectId", "UploadedAt" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "FileName", "ContentType", "FileSizeBytes", "UploadedByUserId" });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectFiles_UploadedByUserId",
                schema: "dbo",
                table: "ProjectFiles",
                column: "UploadedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectMembers_User",
                schema: "dbo",
                table: "ProjectMembers",
                columns: new[] { "UserId", "LeftAt" })
                .Annotation("SqlServer:Include", new[] { "ProjectId", "ProjectRole", "JoinedAt" });

            migrationBuilder.CreateIndex(
                name: "UX_ProjectMembers_ActiveMember",
                schema: "dbo",
                table: "ProjectMembers",
                columns: new[] { "ProjectId", "UserId" },
                unique: true,
                filter: "[LeftAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Projects_CreatedByUserId",
                schema: "dbo",
                table: "Projects",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Projects_Customer_Status",
                schema: "dbo",
                table: "Projects",
                columns: new[] { "CustomerId", "Status" })
                .Annotation("SqlServer:Include", new[] { "ProjectCode", "Name", "StartDate", "EndDate", "ProgressPercentage", "BudgetAmount" });

            migrationBuilder.CreateIndex(
                name: "IX_Projects_Manager_Status",
                schema: "dbo",
                table: "Projects",
                columns: new[] { "ProjectManagerId", "Status" },
                filter: "[ProjectManagerId] IS NOT NULL")
                .Annotation("SqlServer:Include", new[] { "ProjectCode", "Name", "EndDate", "ProgressPercentage" });

            migrationBuilder.CreateIndex(
                name: "IX_Projects_Status_EndDate",
                schema: "dbo",
                table: "Projects",
                columns: new[] { "Status", "EndDate" })
                .Annotation("SqlServer:Include", new[] { "ProjectCode", "Name", "ProjectManagerId", "ProgressPercentage" });

            migrationBuilder.CreateIndex(
                name: "UX_Projects_SourceQuotation",
                schema: "dbo",
                table: "Projects",
                column: "SourceQuotationId",
                unique: true,
                filter: "[SourceQuotationId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectStages_ProjectId",
                schema: "dbo",
                table: "ProjectStages",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectStatusHistory_ChangedByUserId",
                schema: "dbo",
                table: "ProjectStatusHistory",
                column: "ChangedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectStatusHistory_ProjectId",
                schema: "dbo",
                table: "ProjectStatusHistory",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTasks_Assignee_Status",
                schema: "dbo",
                table: "ProjectTasks",
                columns: new[] { "AssignedToUserId", "Status", "DueDate" },
                filter: "[AssignedToUserId] IS NOT NULL")
                .Annotation("SqlServer:Include", new[] { "ProjectId", "Title", "Priority", "ProgressPercentage" });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTasks_CreatedByUserId",
                schema: "dbo",
                table: "ProjectTasks",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTasks_ParentTaskId",
                schema: "dbo",
                table: "ProjectTasks",
                column: "ParentTaskId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTasks_Project_Status",
                schema: "dbo",
                table: "ProjectTasks",
                columns: new[] { "ProjectId", "Status", "DueDate" })
                .Annotation("SqlServer:Include", new[] { "Title", "AssignedToUserId", "Priority", "ProgressPercentage" });

            migrationBuilder.CreateIndex(
                name: "IX_ProjectTasks_StageId",
                schema: "dbo",
                table: "ProjectTasks",
                column: "StageId");

            migrationBuilder.CreateIndex(
                name: "UX_PurchaseInvoiceItems_Invoice_Line",
                schema: "dbo",
                table: "PurchaseInvoiceItems",
                columns: new[] { "PurchaseInvoiceId", "LineNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PurchaseInvoices_CreatedByUserId",
                schema: "dbo",
                table: "PurchaseInvoices",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_PurchaseInvoices_PostedByUserId",
                schema: "dbo",
                table: "PurchaseInvoices",
                column: "PostedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_PurchaseInvoices_ProjectId",
                schema: "dbo",
                table: "PurchaseInvoices",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_PurchaseInvoices_SupplierId",
                schema: "dbo",
                table: "PurchaseInvoices",
                column: "SupplierId");

            migrationBuilder.CreateIndex(
                name: "IX_QuotationItems_Quotation",
                schema: "dbo",
                table: "QuotationItems",
                columns: new[] { "QuotationId", "LineNumber" })
                .Annotation("SqlServer:Include", new[] { "Description", "Quantity", "UnitPrice", "LineTotal" });

            migrationBuilder.CreateIndex(
                name: "IX_QuotationItems_ServiceId",
                schema: "dbo",
                table: "QuotationItems",
                column: "ServiceId");

            migrationBuilder.CreateIndex(
                name: "UX_QuotationPaymentTerms_Quotation_Installment",
                schema: "dbo",
                table: "QuotationPaymentTerms",
                columns: new[] { "QuotationId", "InstallmentNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_ApprovedByUserId",
                schema: "dbo",
                table: "Quotations",
                column: "ApprovedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_CreatedByUserId",
                schema: "dbo",
                table: "Quotations",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_Customer_Date",
                schema: "dbo",
                table: "Quotations",
                columns: new[] { "CustomerId", "IssueDate" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "QuotationNumber", "Title", "Status", "TotalAmount" });

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_Status_Date",
                schema: "dbo",
                table: "Quotations",
                columns: new[] { "Status", "IssueDate" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "CustomerId", "QuotationNumber", "Title", "TotalAmount" });

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_ReplacedById",
                schema: "dbo",
                table: "RefreshTokens",
                column: "ReplacedById");

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_User_ExpiresAt",
                schema: "dbo",
                table: "RefreshTokens",
                columns: new[] { "UserId", "ExpiresAt" },
                descending: new[] { false, true })
                .Annotation("SqlServer:Include", new[] { "RevokedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_Users_Role_Active",
                schema: "dbo",
                table: "Users",
                columns: new[] { "RoleId", "IsActive" })
                .Annotation("SqlServer:Include", new[] { "FullName", "Email", "PhoneNumber" });

            migrationBuilder.CreateIndex(
                name: "UX_Users_Email",
                schema: "dbo",
                table: "Users",
                column: "Email",
                unique: true,
                filter: "[Email] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "UX_Users_PhoneNumber",
                schema: "dbo",
                table: "Users",
                column: "PhoneNumber",
                unique: true,
                filter: "[PhoneNumber] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AuditLogs",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "CustomerContacts",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Expenses",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "InvoiceItems",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "JournalEntryLines",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Notifications",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Payments",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "PaymentVoucherAllocations",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "ProjectCorrespondences",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "ProjectFiles",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "ProjectMembers",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "ProjectStatusHistory",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "ProjectTasks",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "PurchaseInvoiceItems",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "QuotationItems",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "QuotationPaymentTerms",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "RefreshTokens",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Accounts",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "CostCenters",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "JournalEntries",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Invoices",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "PaymentVouchers",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "ProjectStages",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "PurchaseInvoices",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Services",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Branches",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Projects",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Suppliers",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Quotations",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Users",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Customers",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "Roles",
                schema: "dbo");
        }
    }
}
