IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

CREATE TABLE [dbo].[Accounts] (
    [Id] bigint NOT NULL IDENTITY,
    [AccountCode] varchar(30) NOT NULL,
    [AccountName] nvarchar(200) NOT NULL,
    [ParentAccountId] bigint NULL,
    [AccountType] varchar(20) NOT NULL,
    [IsPostingAllowed] bit NOT NULL DEFAULT (((1))),
    [IsActive] bit NOT NULL DEFAULT (((1))),
    [Description] nvarchar(500) NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Accounts] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Accounts_AccountCode] UNIQUE ([AccountCode]),
    CONSTRAINT [CK_Accounts_AccountType] CHECK ((([AccountType]='Expense' OR [AccountType]='Revenue' OR [AccountType]='Equity' OR [AccountType]='Liability' OR [AccountType]='Asset'))),
    CONSTRAINT [CK_Accounts_Name_NotEmpty] CHECK (((len(ltrim(rtrim([AccountName])))>(0)))),
    CONSTRAINT [FK_Accounts_ParentAccount] FOREIGN KEY ([ParentAccountId]) REFERENCES [dbo].[Accounts] ([Id])
);
GO

CREATE TABLE [dbo].[Branches] (
    [Id] bigint NOT NULL IDENTITY,
    [BranchCode] varchar(30) NOT NULL,
    [Name] nvarchar(200) NOT NULL,
    [Address] nvarchar(500) NULL,
    [City] nvarchar(100) NULL,
    [IsActive] bit NOT NULL DEFAULT (((1))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Branches] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Branches_BranchCode] UNIQUE ([BranchCode]),
    CONSTRAINT [CK_Branches_Name] CHECK (((len(ltrim(rtrim([Name])))>(0))))
);
GO

CREATE TABLE [dbo].[Customers] (
    [Id] bigint NOT NULL IDENTITY,
    [CustomerCode] varchar(30) NOT NULL,
    [Name] nvarchar(200) NOT NULL,
    [CustomerType] varchar(20) NOT NULL DEFAULT (('Company')),
    [Email] nvarchar(254) NULL,
    [PhoneNumber] nvarchar(30) NULL,
    [Address] nvarchar(500) NULL,
    [City] nvarchar(100) NULL,
    [TaxNumber] varchar(50) NULL,
    [CommercialRegister] varchar(50) NULL,
    [Source] nvarchar(100) NULL,
    [Notes] nvarchar(1000) NULL,
    [IsActive] bit NOT NULL DEFAULT (((1))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Customers] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Customers_Code] UNIQUE ([CustomerCode]),
    CONSTRAINT [CK_Customers_Code_NotEmpty] CHECK (((len(ltrim(rtrim([CustomerCode])))>(0)))),
    CONSTRAINT [CK_Customers_Name_NotEmpty] CHECK (((len(ltrim(rtrim([Name])))>(0)))),
    CONSTRAINT [CK_Customers_Type] CHECK ((([CustomerType]='Company' OR [CustomerType]='Individual')))
);
GO

CREATE TABLE [dbo].[Roles] (
    [Id] tinyint NOT NULL IDENTITY,
    [Name] varchar(30) NOT NULL,
    [Description] nvarchar(250) NULL,
    CONSTRAINT [PK_Roles] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Roles_Name] UNIQUE ([Name]),
    CONSTRAINT [CK_Roles_Name_NotEmpty] CHECK (((len(ltrim(rtrim([Name])))>(0))))
);
GO

CREATE TABLE [dbo].[Services] (
    [Id] bigint NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Category] nvarchar(100) NULL,
    [Description] nvarchar(1000) NULL,
    [DefaultPrice] decimal(19,4) NOT NULL,
    [IsActive] bit NOT NULL DEFAULT (((1))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Services] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_Services_DefaultPrice] CHECK ((([DefaultPrice]>=(0))))
);
GO

CREATE TABLE [dbo].[Suppliers] (
    [Id] bigint NOT NULL IDENTITY,
    [SupplierCode] varchar(30) NOT NULL,
    [Name] nvarchar(200) NOT NULL,
    [PhoneNumber] varchar(30) NULL,
    [Email] nvarchar(254) NULL,
    [Address] nvarchar(500) NULL,
    [City] nvarchar(100) NULL,
    [TaxNumber] varchar(50) NULL,
    [CommercialRegister] varchar(50) NULL,
    [Notes] nvarchar(1000) NULL,
    [IsActive] bit NOT NULL DEFAULT (((1))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Suppliers] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Suppliers_SupplierCode] UNIQUE ([SupplierCode]),
    CONSTRAINT [CK_Suppliers_Name_NotEmpty] CHECK (((len(ltrim(rtrim([Name])))>(0))))
);
GO

CREATE TABLE [dbo].[CostCenters] (
    [Id] bigint NOT NULL IDENTITY,
    [CostCenterCode] varchar(30) NOT NULL,
    [Name] nvarchar(200) NOT NULL,
    [ParentCostCenterId] bigint NULL,
    [BranchId] bigint NULL,
    [Description] nvarchar(500) NULL,
    [IsActive] bit NOT NULL DEFAULT (((1))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_CostCenters] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_CostCenters_Code] UNIQUE ([CostCenterCode]),
    CONSTRAINT [FK_CostCenters_Branches] FOREIGN KEY ([BranchId]) REFERENCES [dbo].[Branches] ([Id]),
    CONSTRAINT [FK_CostCenters_Parent] FOREIGN KEY ([ParentCostCenterId]) REFERENCES [dbo].[CostCenters] ([Id])
);
GO

CREATE TABLE [dbo].[CustomerContacts] (
    [Id] bigint NOT NULL IDENTITY,
    [CustomerId] bigint NOT NULL,
    [FullName] nvarchar(200) NOT NULL,
    [JobTitle] nvarchar(100) NULL,
    [Email] nvarchar(254) NULL,
    [PhoneNumber] nvarchar(30) NULL,
    [IsPrimary] bit NOT NULL DEFAULT (((0))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    CONSTRAINT [PK_CustomerContacts] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_CustomerContacts_Contact] CHECK ((([Email] IS NOT NULL OR [PhoneNumber] IS NOT NULL))),
    CONSTRAINT [CK_CustomerContacts_Name_NotEmpty] CHECK (((len(ltrim(rtrim([FullName])))>(0)))),
    CONSTRAINT [FK_CustomerContacts_Customers] FOREIGN KEY ([CustomerId]) REFERENCES [dbo].[Customers] ([Id])
);
GO

CREATE TABLE [dbo].[Users] (
    [Id] bigint NOT NULL IDENTITY,
    [RoleId] tinyint NOT NULL,
    [FullName] nvarchar(200) NOT NULL,
    [Email] nvarchar(254) NULL,
    [PhoneNumber] nvarchar(30) NULL,
    [PasswordHash] nvarchar(500) NOT NULL,
    [IsActive] bit NOT NULL DEFAULT (((1))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Users] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_Users_Contact] CHECK ((([Email] IS NOT NULL OR [PhoneNumber] IS NOT NULL))),
    CONSTRAINT [CK_Users_FullName_NotEmpty] CHECK (((len(ltrim(rtrim([FullName])))>(0)))),
    CONSTRAINT [CK_Users_PasswordHash_NotEmpty] CHECK (((len(ltrim(rtrim([PasswordHash])))>(0)))),
    CONSTRAINT [FK_Users_Roles] FOREIGN KEY ([RoleId]) REFERENCES [dbo].[Roles] ([Id])
);
GO

CREATE TABLE [dbo].[AuditLogs] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NULL,
    [Action] varchar(50) NOT NULL,
    [EntityType] varchar(50) NOT NULL,
    [EntityId] bigint NULL,
    [OldValues] nvarchar(max) NULL,
    [NewValues] nvarchar(max) NULL,
    [IpAddress] varchar(45) NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    CONSTRAINT [PK_AuditLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_AuditLogs_Action] CHECK (((len(ltrim(rtrim([Action])))>(0)))),
    CONSTRAINT [CK_AuditLogs_EntityType] CHECK (((len(ltrim(rtrim([EntityType])))>(0)))),
    CONSTRAINT [CK_AuditLogs_Json] CHECK (((([OldValues] IS NULL OR isjson([OldValues])=(1)) AND ([NewValues] IS NULL OR isjson([NewValues])=(1))))),
    CONSTRAINT [FK_AuditLogs_Users] FOREIGN KEY ([UserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[JournalEntries] (
    [Id] bigint NOT NULL IDENTITY,
    [EntryNumber] varchar(30) NOT NULL,
    [EntryDate] date NOT NULL,
    [Description] nvarchar(1000) NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('Draft')),
    [SourceType] varchar(50) NULL,
    [SourceId] bigint NULL,
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [PostedByUserId] bigint NULL,
    [PostedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_JournalEntries] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_JournalEntries_EntryNumber] UNIQUE ([EntryNumber]),
    CONSTRAINT [CK_JournalEntries_Status] CHECK ((([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))),
    CONSTRAINT [FK_JournalEntries_CreatedByUser] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_JournalEntries_PostedByUser] FOREIGN KEY ([PostedByUserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[Notifications] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [Title] nvarchar(200) NOT NULL,
    [Message] nvarchar(1000) NOT NULL,
    [EntityType] varchar(50) NULL,
    [EntityId] bigint NULL,
    [IsRead] bit NOT NULL DEFAULT (((0))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [ReadAt] datetime2(0) NULL,
    CONSTRAINT [PK_Notifications] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_Notifications_Entity] CHECK ((([EntityType] IS NULL AND [EntityId] IS NULL OR [EntityType] IS NOT NULL AND [EntityId] IS NOT NULL))),
    CONSTRAINT [CK_Notifications_Message] CHECK (((len(ltrim(rtrim([Message])))>(0)))),
    CONSTRAINT [CK_Notifications_Read] CHECK ((([IsRead]=(0) AND [ReadAt] IS NULL OR [IsRead]=(1) AND [ReadAt] IS NOT NULL))),
    CONSTRAINT [CK_Notifications_Title] CHECK (((len(ltrim(rtrim([Title])))>(0)))),
    CONSTRAINT [FK_Notifications_Users] FOREIGN KEY ([UserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[Quotations] (
    [Id] bigint NOT NULL IDENTITY,
    [CustomerId] bigint NOT NULL,
    [QuotationNumber] varchar(30) NOT NULL,
    [Title] nvarchar(250) NOT NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('Draft')),
    [IssueDate] date NOT NULL DEFAULT ((CONVERT([date],sysutcdatetime()))),
    [ValidUntil] date NULL,
    [SubTotal] decimal(19,4) NOT NULL DEFAULT (((0))),
    [DiscountAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TaxAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TotalAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [Notes] nvarchar(1500) NULL,
    [Terms] nvarchar(2000) NULL,
    [SentAt] datetime2(0) NULL,
    [ApprovedAt] datetime2(0) NULL,
    [RejectedAt] datetime2(0) NULL,
    [ApprovedByUserId] bigint NULL,
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Quotations] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Quotations_Number] UNIQUE ([QuotationNumber]),
    CONSTRAINT [CK_Quotations_Amounts] CHECK ((([SubTotal]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[SubTotal] AND [TaxAmount]>=(0) AND [TotalAmount]=(([SubTotal]-[DiscountAmount])+[TaxAmount])))),
    CONSTRAINT [CK_Quotations_Number_NotEmpty] CHECK (((len(ltrim(rtrim([QuotationNumber])))>(0)))),
    CONSTRAINT [CK_Quotations_Status] CHECK ((([Status]='Cancelled' OR [Status]='ConvertedToProject' OR [Status]='Expired' OR [Status]='Rejected' OR [Status]='Approved' OR [Status]='Sent' OR [Status]='Draft'))),
    CONSTRAINT [CK_Quotations_StatusDates] CHECK (((([Status]<>'Sent' OR [SentAt] IS NOT NULL) AND ([Status]<>'Approved' OR [ApprovedAt] IS NOT NULL) AND ([Status]<>'Rejected' OR [RejectedAt] IS NOT NULL)))),
    CONSTRAINT [CK_Quotations_Title_NotEmpty] CHECK (((len(ltrim(rtrim([Title])))>(0)))),
    CONSTRAINT [CK_Quotations_Validity] CHECK ((([ValidUntil] IS NULL OR [ValidUntil]>=[IssueDate]))),
    CONSTRAINT [FK_Quotations_ApprovedBy] FOREIGN KEY ([ApprovedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Quotations_CreatedBy] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Quotations_Customers] FOREIGN KEY ([CustomerId]) REFERENCES [dbo].[Customers] ([Id])
);
GO

CREATE TABLE [dbo].[RefreshTokens] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [TokenHash] char(64) NOT NULL,
    [ExpiresAt] datetime2(0) NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [RevokedAt] datetime2(0) NULL,
    [ReplacedById] bigint NULL,
    CONSTRAINT [PK_RefreshTokens] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_RefreshTokens_TokenHash] UNIQUE ([TokenHash]),
    CONSTRAINT [CK_RefreshTokens_Expiry] CHECK ((([ExpiresAt]>[CreatedAt]))),
    CONSTRAINT [CK_RefreshTokens_Revocation] CHECK ((([RevokedAt] IS NULL OR [RevokedAt]>=[CreatedAt]))),
    CONSTRAINT [FK_RefreshTokens_ReplacedBy] FOREIGN KEY ([ReplacedById]) REFERENCES [dbo].[RefreshTokens] ([Id]),
    CONSTRAINT [FK_RefreshTokens_Users] FOREIGN KEY ([UserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[Projects] (
    [Id] bigint NOT NULL IDENTITY,
    [CustomerId] bigint NOT NULL,
    [SourceQuotationId] bigint NULL,
    [ProjectManagerId] bigint NULL,
    [ProjectCode] varchar(30) NOT NULL,
    [Name] nvarchar(250) NOT NULL,
    [Description] nvarchar(2000) NULL,
    [Location] nvarchar(500) NULL,
    [StartDate] date NULL,
    [EndDate] date NULL,
    [ActualCompletionDate] date NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('Planned')),
    [ProgressPercentage] decimal(5,2) NOT NULL DEFAULT (((0))),
    [BudgetAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Projects] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Projects_Code] UNIQUE ([ProjectCode]),
    CONSTRAINT [CK_Projects_Budget] CHECK ((([BudgetAmount]>=(0)))),
    CONSTRAINT [CK_Projects_Code_NotEmpty] CHECK (((len(ltrim(rtrim([ProjectCode])))>(0)))),
    CONSTRAINT [CK_Projects_Completion] CHECK ((([ActualCompletionDate] IS NULL OR [StartDate] IS NULL OR [ActualCompletionDate]>=[StartDate]))),
    CONSTRAINT [CK_Projects_Dates] CHECK ((([EndDate] IS NULL OR [StartDate] IS NULL OR [EndDate]>=[StartDate]))),
    CONSTRAINT [CK_Projects_Name_NotEmpty] CHECK (((len(ltrim(rtrim([Name])))>(0)))),
    CONSTRAINT [CK_Projects_Progress] CHECK ((([ProgressPercentage]>=(0) AND [ProgressPercentage]<=(100)))),
    CONSTRAINT [CK_Projects_Status] CHECK ((([Status]='Cancelled' OR [Status]='Completed' OR [Status]='OnHold' OR [Status]='InProgress' OR [Status]='Planned'))),
    CONSTRAINT [FK_Projects_CreatedBy] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Projects_Customers] FOREIGN KEY ([CustomerId]) REFERENCES [dbo].[Customers] ([Id]),
    CONSTRAINT [FK_Projects_Manager] FOREIGN KEY ([ProjectManagerId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Projects_Quotations] FOREIGN KEY ([SourceQuotationId]) REFERENCES [dbo].[Quotations] ([Id])
);
GO

CREATE TABLE [dbo].[QuotationItems] (
    [Id] bigint NOT NULL IDENTITY,
    [QuotationId] bigint NOT NULL,
    [LineNumber] smallint NOT NULL,
    [Description] nvarchar(500) NOT NULL,
    [Quantity] decimal(19,4) NOT NULL,
    [UnitPrice] decimal(19,4) NOT NULL,
    [DiscountAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TaxAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [LineTotal] decimal(19,4) NOT NULL,
    [ServiceId] bigint NULL,
    CONSTRAINT [PK_QuotationItems] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_QuotationItems_Line] UNIQUE ([QuotationId], [LineNumber]),
    CONSTRAINT [CK_QuotationItems_Amounts] CHECK ((([Quantity]>(0) AND [UnitPrice]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[Quantity]*[UnitPrice] AND [TaxAmount]>=(0) AND [LineTotal]=(([Quantity]*[UnitPrice]-[DiscountAmount])+[TaxAmount])))),
    CONSTRAINT [CK_QuotationItems_Description] CHECK (((len(ltrim(rtrim([Description])))>(0)))),
    CONSTRAINT [CK_QuotationItems_LineNumber] CHECK ((([LineNumber]>(0)))),
    CONSTRAINT [CK_QuotationItems_Quantity] CHECK ((([Quantity]>(0)))),
    CONSTRAINT [CK_QuotationItems_UnitPrice] CHECK ((([UnitPrice]>=(0)))),
    CONSTRAINT [FK_QuotationItems_Quotations] FOREIGN KEY ([QuotationId]) REFERENCES [dbo].[Quotations] ([Id]),
    CONSTRAINT [FK_QuotationItems_Services] FOREIGN KEY ([ServiceId]) REFERENCES [dbo].[Services] ([Id])
);
GO

CREATE TABLE [dbo].[QuotationPaymentTerms] (
    [Id] bigint NOT NULL IDENTITY,
    [QuotationId] bigint NOT NULL,
    [InstallmentNumber] smallint NOT NULL,
    [Description] nvarchar(500) NULL,
    [Percentage] decimal(5,2) NULL,
    [Amount] decimal(19,4) NULL,
    [DueAfterDays] int NULL,
    [DueDate] date NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    CONSTRAINT [PK_QuotationPaymentTerms] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_QuotationPaymentTerms_Amount] CHECK ((([Amount] IS NULL OR [Amount]>=(0)))),
    CONSTRAINT [CK_QuotationPaymentTerms_DueAfterDays] CHECK ((([DueAfterDays] IS NULL OR [DueAfterDays]>=(0)))),
    CONSTRAINT [CK_QuotationPaymentTerms_InstallmentNumber] CHECK ((([InstallmentNumber]>(0)))),
    CONSTRAINT [CK_QuotationPaymentTerms_Percentage] CHECK ((([Percentage] IS NULL OR [Percentage]>=(0) AND [Percentage]<=(100)))),
    CONSTRAINT [CK_QuotationPaymentTerms_Value] CHECK ((([Percentage] IS NOT NULL OR [Amount] IS NOT NULL))),
    CONSTRAINT [FK_QuotationPaymentTerms_Quotations] FOREIGN KEY ([QuotationId]) REFERENCES [dbo].[Quotations] ([Id])
);
GO

CREATE TABLE [dbo].[Expenses] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NULL,
    [ExpenseNumber] varchar(30) NOT NULL,
    [ExpenseDate] date NOT NULL DEFAULT ((CONVERT([date],sysutcdatetime()))),
    [Category] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NOT NULL,
    [Amount] decimal(19,4) NOT NULL,
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_Expenses] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Expenses_Number] UNIQUE ([ExpenseNumber]),
    CONSTRAINT [CK_Expenses_Amount] CHECK ((([Amount]>(0)))),
    CONSTRAINT [CK_Expenses_Category_NotEmpty] CHECK (((len(ltrim(rtrim([Category])))>(0)))),
    CONSTRAINT [CK_Expenses_Description_NotEmpty] CHECK (((len(ltrim(rtrim([Description])))>(0)))),
    CONSTRAINT [CK_Expenses_Number_NotEmpty] CHECK (((len(ltrim(rtrim([ExpenseNumber])))>(0)))),
    CONSTRAINT [FK_Expenses_CreatedBy] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Expenses_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id])
);
GO

CREATE TABLE [dbo].[Invoices] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NULL,
    [InvoiceNumber] varchar(30) NOT NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('Draft')),
    [IssueDate] date NOT NULL DEFAULT ((CONVERT([date],sysutcdatetime()))),
    [DueDate] date NULL,
    [SubTotal] decimal(19,4) NOT NULL DEFAULT (((0))),
    [DiscountAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TaxAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TotalAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [Notes] nvarchar(1000) NULL,
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    [CustomerId] bigint NULL,
    CONSTRAINT [PK_Invoices] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Invoices_Number] UNIQUE ([InvoiceNumber]),
    CONSTRAINT [CK_Invoices_Amounts] CHECK ((([SubTotal]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[SubTotal] AND [TaxAmount]>=(0) AND [TotalAmount]=(([SubTotal]-[DiscountAmount])+[TaxAmount])))),
    CONSTRAINT [CK_Invoices_Dates] CHECK ((([DueDate] IS NULL OR [DueDate]>=[IssueDate]))),
    CONSTRAINT [CK_Invoices_Number_NotEmpty] CHECK (((len(ltrim(rtrim([InvoiceNumber])))>(0)))),
    CONSTRAINT [CK_Invoices_Status] CHECK ((([Status]='Cancelled' OR [Status]='Paid' OR [Status]='PartiallyPaid' OR [Status]='Issued' OR [Status]='Draft'))),
    CONSTRAINT [FK_Invoices_CreatedBy] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Invoices_Customers] FOREIGN KEY ([CustomerId]) REFERENCES [dbo].[Customers] ([Id]),
    CONSTRAINT [FK_Invoices_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id])
);
GO

CREATE TABLE [dbo].[JournalEntryLines] (
    [Id] bigint NOT NULL IDENTITY,
    [JournalEntryId] bigint NOT NULL,
    [LineNumber] smallint NOT NULL,
    [AccountId] bigint NOT NULL,
    [BranchId] bigint NULL,
    [CostCenterId] bigint NULL,
    [ProjectId] bigint NULL,
    [Description] nvarchar(500) NULL,
    [Debit] decimal(19,4) NOT NULL DEFAULT (((0))),
    [Credit] decimal(19,4) NOT NULL DEFAULT (((0))),
    CONSTRAINT [PK_JournalEntryLines] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_JournalEntryLines_DebitCredit] CHECK ((([Debit]>(0) AND [Credit]=(0) OR [Credit]>(0) AND [Debit]=(0)))),
    CONSTRAINT [FK_JournalEntryLines_Accounts] FOREIGN KEY ([AccountId]) REFERENCES [dbo].[Accounts] ([Id]),
    CONSTRAINT [FK_JournalEntryLines_Branches] FOREIGN KEY ([BranchId]) REFERENCES [dbo].[Branches] ([Id]),
    CONSTRAINT [FK_JournalEntryLines_CostCenters] FOREIGN KEY ([CostCenterId]) REFERENCES [dbo].[CostCenters] ([Id]),
    CONSTRAINT [FK_JournalEntryLines_JournalEntries] FOREIGN KEY ([JournalEntryId]) REFERENCES [dbo].[JournalEntries] ([Id]),
    CONSTRAINT [FK_JournalEntryLines_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id])
);
GO

CREATE TABLE [dbo].[PaymentVouchers] (
    [Id] bigint NOT NULL IDENTITY,
    [VoucherNumber] varchar(30) NOT NULL,
    [SupplierId] bigint NULL,
    [BeneficiaryName] nvarchar(200) NULL,
    [ProjectId] bigint NULL,
    [VoucherDate] date NOT NULL,
    [PaymentMethod] varchar(20) NOT NULL,
    [Amount] decimal(19,4) NOT NULL,
    [ReferenceNumber] nvarchar(100) NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('Draft')),
    [Notes] nvarchar(1000) NULL,
    [PaidByUserId] bigint NOT NULL,
    [PostedByUserId] bigint NULL,
    [PostedAt] datetime2(0) NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_PaymentVouchers] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_PaymentVouchers_Number] UNIQUE ([VoucherNumber]),
    CONSTRAINT [CK_PaymentVouchers_Amount] CHECK ((([Amount]>(0)))),
    CONSTRAINT [CK_PaymentVouchers_Beneficiary] CHECK ((([SupplierId] IS NOT NULL OR [BeneficiaryName] IS NOT NULL))),
    CONSTRAINT [CK_PaymentVouchers_Method] CHECK ((([PaymentMethod]='Other' OR [PaymentMethod]='Cheque' OR [PaymentMethod]='Card' OR [PaymentMethod]='BankTransfer' OR [PaymentMethod]='Cash'))),
    CONSTRAINT [CK_PaymentVouchers_Status] CHECK ((([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))),
    CONSTRAINT [FK_PaymentVouchers_PaidByUser] FOREIGN KEY ([PaidByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_PaymentVouchers_PostedByUser] FOREIGN KEY ([PostedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_PaymentVouchers_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id]),
    CONSTRAINT [FK_PaymentVouchers_Suppliers] FOREIGN KEY ([SupplierId]) REFERENCES [dbo].[Suppliers] ([Id])
);
GO

CREATE TABLE [dbo].[ProjectCorrespondences] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NOT NULL,
    [CorrespondenceType] varchar(20) NOT NULL,
    [Subject] nvarchar(300) NOT NULL,
    [ReferenceNumber] nvarchar(100) NULL,
    [CorrespondenceDate] date NOT NULL,
    [Notes] nvarchar(2000) NULL,
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    CONSTRAINT [PK_ProjectCorrespondences] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_ProjectCorrespondences_Type] CHECK ((([CorrespondenceType]='Outgoing' OR [CorrespondenceType]='Incoming'))),
    CONSTRAINT [FK_ProjectCorrespondences_Project] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id]),
    CONSTRAINT [FK_ProjectCorrespondences_User] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[ProjectFiles] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NOT NULL,
    [UploadedByUserId] bigint NOT NULL,
    [FileName] nvarchar(260) NOT NULL,
    [StorageKey] nvarchar(500) NOT NULL,
    [ContentType] nvarchar(100) NULL,
    [FileSizeBytes] bigint NOT NULL,
    [Description] nvarchar(500) NULL,
    [UploadedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    CONSTRAINT [PK_ProjectFiles] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_ProjectFiles_StorageKey] UNIQUE ([StorageKey]),
    CONSTRAINT [CK_ProjectFiles_FileName] CHECK (((len(ltrim(rtrim([FileName])))>(0)))),
    CONSTRAINT [CK_ProjectFiles_Size] CHECK ((([FileSizeBytes]>(0)))),
    CONSTRAINT [CK_ProjectFiles_StorageKey] CHECK (((len(ltrim(rtrim([StorageKey])))>(0)))),
    CONSTRAINT [FK_ProjectFiles_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id]),
    CONSTRAINT [FK_ProjectFiles_UploadedBy] FOREIGN KEY ([UploadedByUserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[ProjectMembers] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NOT NULL,
    [UserId] bigint NOT NULL,
    [ProjectRole] nvarchar(100) NULL,
    [JoinedAt] date NOT NULL DEFAULT ((CONVERT([date],sysutcdatetime()))),
    [LeftAt] date NULL,
    CONSTRAINT [PK_ProjectMembers] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_ProjectMembers_Project_User] UNIQUE ([ProjectId], [UserId]),
    CONSTRAINT [CK_ProjectMembers_Dates] CHECK ((([LeftAt] IS NULL OR [LeftAt]>=[JoinedAt]))),
    CONSTRAINT [FK_ProjectMembers_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id]),
    CONSTRAINT [FK_ProjectMembers_Users] FOREIGN KEY ([UserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[ProjectStages] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NOT NULL,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(1000) NULL,
    [StageOrder] int NOT NULL,
    [StartDate] date NULL,
    [EndDate] date NULL,
    [Status] varchar(20) NOT NULL,
    [ProgressPercentage] decimal(5,2) NOT NULL DEFAULT (((0))),
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    CONSTRAINT [PK_ProjectStages] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_ProjectStages_Progress] CHECK ((([ProgressPercentage]>=(0) AND [ProgressPercentage]<=(100)))),
    CONSTRAINT [FK_ProjectStages_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id])
);
GO

CREATE TABLE [dbo].[ProjectStatusHistory] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NOT NULL,
    [OldStatus] varchar(20) NULL,
    [NewStatus] varchar(20) NOT NULL,
    [Reason] nvarchar(1000) NULL,
    [ChangedByUserId] bigint NOT NULL,
    [ChangedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    CONSTRAINT [PK_ProjectStatusHistory] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ProjectStatusHistory_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id]),
    CONSTRAINT [FK_ProjectStatusHistory_Users] FOREIGN KEY ([ChangedByUserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[PurchaseInvoices] (
    [Id] bigint NOT NULL IDENTITY,
    [SupplierId] bigint NOT NULL,
    [ProjectId] bigint NULL,
    [PurchaseInvoiceNumber] varchar(30) NOT NULL,
    [SupplierInvoiceNumber] varchar(100) NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('Draft')),
    [IssueDate] date NOT NULL,
    [DueDate] date NULL,
    [SubTotal] decimal(19,4) NOT NULL DEFAULT (((0))),
    [DiscountAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TaxAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TotalAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [Notes] nvarchar(1500) NULL,
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [PostedAt] datetime2(0) NULL,
    [PostedByUserId] bigint NULL,
    [RowVersion] timestamp NOT NULL,
    CONSTRAINT [PK_PurchaseInvoices] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_PurchaseInvoices_Number] UNIQUE ([PurchaseInvoiceNumber]),
    CONSTRAINT [CK_PurchaseInvoices_Amounts] CHECK ((([SubTotal]>=(0) AND [DiscountAmount]>=(0) AND [TaxAmount]>=(0) AND [TotalAmount]>=(0)))),
    CONSTRAINT [CK_PurchaseInvoices_Dates] CHECK ((([DueDate] IS NULL OR [DueDate]>=[IssueDate]))),
    CONSTRAINT [CK_PurchaseInvoices_Status] CHECK ((([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))),
    CONSTRAINT [FK_PurchaseInvoices_CreatedByUser] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_PurchaseInvoices_PostedByUser] FOREIGN KEY ([PostedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_PurchaseInvoices_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id]),
    CONSTRAINT [FK_PurchaseInvoices_Suppliers] FOREIGN KEY ([SupplierId]) REFERENCES [dbo].[Suppliers] ([Id])
);
GO

CREATE TABLE [dbo].[InvoiceItems] (
    [Id] bigint NOT NULL IDENTITY,
    [InvoiceId] bigint NOT NULL,
    [LineNumber] smallint NOT NULL,
    [Description] nvarchar(500) NOT NULL,
    [Quantity] decimal(19,4) NOT NULL,
    [UnitPrice] decimal(19,4) NOT NULL,
    [DiscountAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TaxAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [LineTotal] decimal(19,4) NOT NULL,
    [ServiceId] bigint NULL,
    CONSTRAINT [PK_InvoiceItems] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_InvoiceItems_Line] UNIQUE ([InvoiceId], [LineNumber]),
    CONSTRAINT [CK_InvoiceItems_Amounts] CHECK ((([Quantity]>(0) AND [UnitPrice]>=(0) AND [DiscountAmount]>=(0) AND [DiscountAmount]<=[Quantity]*[UnitPrice] AND [TaxAmount]>=(0) AND [LineTotal]=(([Quantity]*[UnitPrice]-[DiscountAmount])+[TaxAmount])))),
    CONSTRAINT [CK_InvoiceItems_Description] CHECK (((len(ltrim(rtrim([Description])))>(0)))),
    CONSTRAINT [CK_InvoiceItems_LineNumber] CHECK ((([LineNumber]>(0)))),
    CONSTRAINT [FK_InvoiceItems_Invoices] FOREIGN KEY ([InvoiceId]) REFERENCES [dbo].[Invoices] ([Id]),
    CONSTRAINT [FK_InvoiceItems_Services] FOREIGN KEY ([ServiceId]) REFERENCES [dbo].[Services] ([Id])
);
GO

CREATE TABLE [dbo].[Payments] (
    [Id] bigint NOT NULL IDENTITY,
    [InvoiceId] bigint NULL,
    [PaymentNumber] varchar(30) NOT NULL,
    [PaymentDate] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [PaymentMethod] varchar(20) NOT NULL,
    [Amount] decimal(19,4) NOT NULL,
    [ReferenceNumber] nvarchar(100) NULL,
    [Notes] nvarchar(500) NULL,
    [ReceivedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [RowVersion] timestamp NOT NULL,
    [CustomerId] bigint NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('Draft')),
    [PostedAt] datetime2(0) NULL,
    [PostedByUserId] bigint NULL,
    CONSTRAINT [PK_Payments] PRIMARY KEY ([Id]),
    CONSTRAINT [UQ_Payments_Number] UNIQUE ([PaymentNumber]),
    CONSTRAINT [CK_Payments_Amount] CHECK ((([Amount]>(0)))),
    CONSTRAINT [CK_Payments_Method] CHECK ((([PaymentMethod]='Other' OR [PaymentMethod]='BankTransfer' OR [PaymentMethod]='Card' OR [PaymentMethod]='Cash'))),
    CONSTRAINT [CK_Payments_Number_NotEmpty] CHECK (((len(ltrim(rtrim([PaymentNumber])))>(0)))),
    CONSTRAINT [CK_Payments_Status] CHECK ((([Status]='Cancelled' OR [Status]='Posted' OR [Status]='Draft'))),
    CONSTRAINT [FK_Payments_Customers] FOREIGN KEY ([CustomerId]) REFERENCES [dbo].[Customers] ([Id]),
    CONSTRAINT [FK_Payments_Invoices] FOREIGN KEY ([InvoiceId]) REFERENCES [dbo].[Invoices] ([Id]),
    CONSTRAINT [FK_Payments_PostedByUser] FOREIGN KEY ([PostedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_Payments_ReceivedBy] FOREIGN KEY ([ReceivedByUserId]) REFERENCES [dbo].[Users] ([Id])
);
GO

CREATE TABLE [dbo].[ProjectTasks] (
    [Id] bigint NOT NULL IDENTITY,
    [ProjectId] bigint NOT NULL,
    [ParentTaskId] bigint NULL,
    [AssignedToUserId] bigint NULL,
    [Title] nvarchar(250) NOT NULL,
    [Description] nvarchar(2000) NULL,
    [Status] varchar(20) NOT NULL DEFAULT (('ToDo')),
    [Priority] varchar(10) NOT NULL DEFAULT (('Medium')),
    [StartDate] date NULL,
    [DueDate] date NULL,
    [CompletedAt] datetime2(0) NULL,
    [ProgressPercentage] decimal(5,2) NOT NULL DEFAULT (((0))),
    [CreatedByUserId] bigint NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysutcdatetime())),
    [UpdatedAt] datetime2(0) NULL,
    [RowVersion] timestamp NOT NULL,
    [StageId] bigint NULL,
    [TaskType] varchar(20) NULL,
    CONSTRAINT [PK_ProjectTasks] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_ProjectTasks_Completion] CHECK ((([Status]='Completed' AND [CompletedAt] IS NOT NULL AND [ProgressPercentage]=(100) OR [Status]<>'Completed' AND [CompletedAt] IS NULL))),
    CONSTRAINT [CK_ProjectTasks_Dates] CHECK ((([DueDate] IS NULL OR [StartDate] IS NULL OR [DueDate]>=[StartDate]))),
    CONSTRAINT [CK_ProjectTasks_Priority] CHECK ((([Priority]='Urgent' OR [Priority]='High' OR [Priority]='Medium' OR [Priority]='Low'))),
    CONSTRAINT [CK_ProjectTasks_Progress] CHECK ((([ProgressPercentage]>=(0) AND [ProgressPercentage]<=(100)))),
    CONSTRAINT [CK_ProjectTasks_Status] CHECK ((([Status]='Cancelled' OR [Status]='Completed' OR [Status]='InProgress' OR [Status]='ToDo'))),
    CONSTRAINT [CK_ProjectTasks_TaskType] CHECK ((([TaskType] IS NULL OR ([TaskType]='Administrative' OR [TaskType]='Technical')))),
    CONSTRAINT [CK_ProjectTasks_Title_NotEmpty] CHECK (((len(ltrim(rtrim([Title])))>(0)))),
    CONSTRAINT [FK_ProjectTasks_AssignedTo] FOREIGN KEY ([AssignedToUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_ProjectTasks_CreatedBy] FOREIGN KEY ([CreatedByUserId]) REFERENCES [dbo].[Users] ([Id]),
    CONSTRAINT [FK_ProjectTasks_Parent] FOREIGN KEY ([ParentTaskId]) REFERENCES [dbo].[ProjectTasks] ([Id]),
    CONSTRAINT [FK_ProjectTasks_ProjectStages] FOREIGN KEY ([StageId]) REFERENCES [dbo].[ProjectStages] ([Id]),
    CONSTRAINT [FK_ProjectTasks_Projects] FOREIGN KEY ([ProjectId]) REFERENCES [dbo].[Projects] ([Id])
);
GO

CREATE TABLE [dbo].[PaymentVoucherAllocations] (
    [Id] bigint NOT NULL IDENTITY,
    [PaymentVoucherId] bigint NOT NULL,
    [PurchaseInvoiceId] bigint NOT NULL,
    [AllocatedAmount] decimal(19,4) NOT NULL,
    [CreatedAt] datetime2(0) NOT NULL DEFAULT ((sysdatetime())),
    CONSTRAINT [PK_PaymentVoucherAllocations] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_PaymentVoucherAllocations_Amount] CHECK ((([AllocatedAmount]>(0)))),
    CONSTRAINT [FK_PaymentVoucherAllocations_Invoice] FOREIGN KEY ([PurchaseInvoiceId]) REFERENCES [dbo].[PurchaseInvoices] ([Id]),
    CONSTRAINT [FK_PaymentVoucherAllocations_Voucher] FOREIGN KEY ([PaymentVoucherId]) REFERENCES [dbo].[PaymentVouchers] ([Id])
);
GO

CREATE TABLE [dbo].[PurchaseInvoiceItems] (
    [Id] bigint NOT NULL IDENTITY,
    [PurchaseInvoiceId] bigint NOT NULL,
    [LineNumber] smallint NOT NULL,
    [Description] nvarchar(500) NOT NULL,
    [Quantity] decimal(19,4) NOT NULL,
    [UnitPrice] decimal(19,4) NOT NULL,
    [DiscountAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [TaxAmount] decimal(19,4) NOT NULL DEFAULT (((0))),
    [LineTotal] decimal(19,4) NOT NULL,
    CONSTRAINT [PK_PurchaseInvoiceItems] PRIMARY KEY ([Id]),
    CONSTRAINT [CK_PurchaseInvoiceItems_Amounts] CHECK ((([DiscountAmount]>=(0) AND [TaxAmount]>=(0) AND [LineTotal]>=(0)))),
    CONSTRAINT [CK_PurchaseInvoiceItems_Quantity] CHECK ((([Quantity]>(0)))),
    CONSTRAINT [CK_PurchaseInvoiceItems_UnitPrice] CHECK ((([UnitPrice]>=(0)))),
    CONSTRAINT [FK_PurchaseInvoiceItems_PurchaseInvoices] FOREIGN KEY ([PurchaseInvoiceId]) REFERENCES [dbo].[PurchaseInvoices] ([Id])
);
GO

CREATE INDEX [IX_Accounts_ParentAccountId] ON [dbo].[Accounts] ([ParentAccountId]);
GO

CREATE INDEX [IX_AuditLogs_Entity] ON [dbo].[AuditLogs] ([EntityType], [EntityId], [CreatedAt] DESC) INCLUDE ([UserId], [Action]);
GO

CREATE INDEX [IX_AuditLogs_User_Date] ON [dbo].[AuditLogs] ([UserId], [CreatedAt] DESC) INCLUDE ([Action], [EntityType], [EntityId]) WHERE [UserId] IS NOT NULL;
GO

CREATE INDEX [IX_CostCenters_BranchId] ON [dbo].[CostCenters] ([BranchId]);
GO

CREATE INDEX [IX_CostCenters_ParentCostCenterId] ON [dbo].[CostCenters] ([ParentCostCenterId]);
GO

CREATE INDEX [IX_CustomerContacts_Customer] ON [dbo].[CustomerContacts] ([CustomerId], [IsPrimary] DESC) INCLUDE ([FullName], [JobTitle], [Email], [PhoneNumber]);
GO

CREATE UNIQUE INDEX [UX_CustomerContacts_OnePrimary] ON [dbo].[CustomerContacts] ([CustomerId]) WHERE [IsPrimary]=(1);
GO

CREATE INDEX [IX_Customers_Name_Active] ON [dbo].[Customers] ([Name], [IsActive]) INCLUDE ([CustomerCode], [Email], [PhoneNumber]);
GO

CREATE INDEX [IX_Expenses_CreatedByUserId] ON [dbo].[Expenses] ([CreatedByUserId]);
GO

CREATE INDEX [IX_Expenses_Project_Date] ON [dbo].[Expenses] ([ProjectId], [ExpenseDate] DESC) INCLUDE ([ExpenseNumber], [Category], [Description], [Amount]);
GO

CREATE INDEX [IX_InvoiceItems_Invoice] ON [dbo].[InvoiceItems] ([InvoiceId], [LineNumber]) INCLUDE ([Description], [Quantity], [UnitPrice], [LineTotal]);
GO

CREATE INDEX [IX_InvoiceItems_ServiceId] ON [dbo].[InvoiceItems] ([ServiceId]);
GO

CREATE INDEX [IX_Invoices_CreatedByUserId] ON [dbo].[Invoices] ([CreatedByUserId]);
GO

CREATE INDEX [IX_Invoices_CustomerId] ON [dbo].[Invoices] ([CustomerId]);
GO

CREATE INDEX [IX_Invoices_Project_Date] ON [dbo].[Invoices] ([ProjectId], [IssueDate] DESC) INCLUDE ([InvoiceNumber], [Status], [DueDate], [TotalAmount]);
GO

CREATE INDEX [IX_Invoices_Status_DueDate] ON [dbo].[Invoices] ([Status], [DueDate]) INCLUDE ([ProjectId], [InvoiceNumber], [IssueDate], [TotalAmount]);
GO

CREATE INDEX [IX_JournalEntries_CreatedByUserId] ON [dbo].[JournalEntries] ([CreatedByUserId]);
GO

CREATE INDEX [IX_JournalEntries_PostedByUserId] ON [dbo].[JournalEntries] ([PostedByUserId]);
GO

CREATE INDEX [IX_JournalEntryLines_AccountId] ON [dbo].[JournalEntryLines] ([AccountId]);
GO

CREATE INDEX [IX_JournalEntryLines_BranchId] ON [dbo].[JournalEntryLines] ([BranchId]);
GO

CREATE INDEX [IX_JournalEntryLines_CostCenterId] ON [dbo].[JournalEntryLines] ([CostCenterId]);
GO

CREATE INDEX [IX_JournalEntryLines_ProjectId] ON [dbo].[JournalEntryLines] ([ProjectId]);
GO

CREATE UNIQUE INDEX [UX_JournalEntryLines_Entry_Line] ON [dbo].[JournalEntryLines] ([JournalEntryId], [LineNumber]);
GO

CREATE INDEX [IX_Notifications_User_Unread] ON [dbo].[Notifications] ([UserId], [IsRead], [CreatedAt] DESC) INCLUDE ([Title], [EntityType], [EntityId], [ReadAt]);
GO

CREATE INDEX [IX_Payments_CustomerId] ON [dbo].[Payments] ([CustomerId]);
GO

CREATE INDEX [IX_Payments_Date] ON [dbo].[Payments] ([PaymentDate] DESC) INCLUDE ([InvoiceId], [PaymentNumber], [PaymentMethod], [Amount]);
GO

CREATE INDEX [IX_Payments_Invoice_Date] ON [dbo].[Payments] ([InvoiceId], [PaymentDate] DESC) INCLUDE ([PaymentNumber], [PaymentMethod], [Amount], [ReferenceNumber]);
GO

CREATE INDEX [IX_Payments_PostedByUserId] ON [dbo].[Payments] ([PostedByUserId]);
GO

CREATE INDEX [IX_Payments_ReceivedByUserId] ON [dbo].[Payments] ([ReceivedByUserId]);
GO

CREATE INDEX [IX_PaymentVoucherAllocations_PurchaseInvoiceId] ON [dbo].[PaymentVoucherAllocations] ([PurchaseInvoiceId]);
GO

CREATE UNIQUE INDEX [UX_PaymentVoucherAllocations_Voucher_Invoice] ON [dbo].[PaymentVoucherAllocations] ([PaymentVoucherId], [PurchaseInvoiceId]);
GO

CREATE INDEX [IX_PaymentVouchers_PaidByUserId] ON [dbo].[PaymentVouchers] ([PaidByUserId]);
GO

CREATE INDEX [IX_PaymentVouchers_PostedByUserId] ON [dbo].[PaymentVouchers] ([PostedByUserId]);
GO

CREATE INDEX [IX_PaymentVouchers_ProjectId] ON [dbo].[PaymentVouchers] ([ProjectId]);
GO

CREATE INDEX [IX_PaymentVouchers_SupplierId] ON [dbo].[PaymentVouchers] ([SupplierId]);
GO

CREATE INDEX [IX_ProjectCorrespondences_CreatedByUserId] ON [dbo].[ProjectCorrespondences] ([CreatedByUserId]);
GO

CREATE INDEX [IX_ProjectCorrespondences_ProjectId] ON [dbo].[ProjectCorrespondences] ([ProjectId]);
GO

CREATE INDEX [IX_ProjectFiles_Project_UploadedAt] ON [dbo].[ProjectFiles] ([ProjectId], [UploadedAt] DESC) INCLUDE ([FileName], [ContentType], [FileSizeBytes], [UploadedByUserId]);
GO

CREATE INDEX [IX_ProjectFiles_UploadedByUserId] ON [dbo].[ProjectFiles] ([UploadedByUserId]);
GO

CREATE INDEX [IX_ProjectMembers_User] ON [dbo].[ProjectMembers] ([UserId], [LeftAt]) INCLUDE ([ProjectId], [ProjectRole], [JoinedAt]);
GO

CREATE UNIQUE INDEX [UX_ProjectMembers_ActiveMember] ON [dbo].[ProjectMembers] ([ProjectId], [UserId]) WHERE [LeftAt] IS NULL;
GO

CREATE INDEX [IX_Projects_CreatedByUserId] ON [dbo].[Projects] ([CreatedByUserId]);
GO

CREATE INDEX [IX_Projects_Customer_Status] ON [dbo].[Projects] ([CustomerId], [Status]) INCLUDE ([ProjectCode], [Name], [StartDate], [EndDate], [ProgressPercentage], [BudgetAmount]);
GO

CREATE INDEX [IX_Projects_Manager_Status] ON [dbo].[Projects] ([ProjectManagerId], [Status]) INCLUDE ([ProjectCode], [Name], [EndDate], [ProgressPercentage]) WHERE [ProjectManagerId] IS NOT NULL;
GO

CREATE INDEX [IX_Projects_Status_EndDate] ON [dbo].[Projects] ([Status], [EndDate]) INCLUDE ([ProjectCode], [Name], [ProjectManagerId], [ProgressPercentage]);
GO

CREATE UNIQUE INDEX [UX_Projects_SourceQuotation] ON [dbo].[Projects] ([SourceQuotationId]) WHERE [SourceQuotationId] IS NOT NULL;
GO

CREATE INDEX [IX_ProjectStages_ProjectId] ON [dbo].[ProjectStages] ([ProjectId]);
GO

CREATE INDEX [IX_ProjectStatusHistory_ChangedByUserId] ON [dbo].[ProjectStatusHistory] ([ChangedByUserId]);
GO

CREATE INDEX [IX_ProjectStatusHistory_ProjectId] ON [dbo].[ProjectStatusHistory] ([ProjectId]);
GO

CREATE INDEX [IX_ProjectTasks_Assignee_Status] ON [dbo].[ProjectTasks] ([AssignedToUserId], [Status], [DueDate]) INCLUDE ([ProjectId], [Title], [Priority], [ProgressPercentage]) WHERE [AssignedToUserId] IS NOT NULL;
GO

CREATE INDEX [IX_ProjectTasks_CreatedByUserId] ON [dbo].[ProjectTasks] ([CreatedByUserId]);
GO

CREATE INDEX [IX_ProjectTasks_ParentTaskId] ON [dbo].[ProjectTasks] ([ParentTaskId]);
GO

CREATE INDEX [IX_ProjectTasks_Project_Status] ON [dbo].[ProjectTasks] ([ProjectId], [Status], [DueDate]) INCLUDE ([Title], [AssignedToUserId], [Priority], [ProgressPercentage]);
GO

CREATE INDEX [IX_ProjectTasks_StageId] ON [dbo].[ProjectTasks] ([StageId]);
GO

CREATE UNIQUE INDEX [UX_PurchaseInvoiceItems_Invoice_Line] ON [dbo].[PurchaseInvoiceItems] ([PurchaseInvoiceId], [LineNumber]);
GO

CREATE INDEX [IX_PurchaseInvoices_CreatedByUserId] ON [dbo].[PurchaseInvoices] ([CreatedByUserId]);
GO

CREATE INDEX [IX_PurchaseInvoices_PostedByUserId] ON [dbo].[PurchaseInvoices] ([PostedByUserId]);
GO

CREATE INDEX [IX_PurchaseInvoices_ProjectId] ON [dbo].[PurchaseInvoices] ([ProjectId]);
GO

CREATE INDEX [IX_PurchaseInvoices_SupplierId] ON [dbo].[PurchaseInvoices] ([SupplierId]);
GO

CREATE INDEX [IX_QuotationItems_Quotation] ON [dbo].[QuotationItems] ([QuotationId], [LineNumber]) INCLUDE ([Description], [Quantity], [UnitPrice], [LineTotal]);
GO

CREATE INDEX [IX_QuotationItems_ServiceId] ON [dbo].[QuotationItems] ([ServiceId]);
GO

CREATE UNIQUE INDEX [UX_QuotationPaymentTerms_Quotation_Installment] ON [dbo].[QuotationPaymentTerms] ([QuotationId], [InstallmentNumber]);
GO

CREATE INDEX [IX_Quotations_ApprovedByUserId] ON [dbo].[Quotations] ([ApprovedByUserId]);
GO

CREATE INDEX [IX_Quotations_CreatedByUserId] ON [dbo].[Quotations] ([CreatedByUserId]);
GO

CREATE INDEX [IX_Quotations_Customer_Date] ON [dbo].[Quotations] ([CustomerId], [IssueDate] DESC) INCLUDE ([QuotationNumber], [Title], [Status], [TotalAmount]);
GO

CREATE INDEX [IX_Quotations_Status_Date] ON [dbo].[Quotations] ([Status], [IssueDate] DESC) INCLUDE ([CustomerId], [QuotationNumber], [Title], [TotalAmount]);
GO

CREATE INDEX [IX_RefreshTokens_ReplacedById] ON [dbo].[RefreshTokens] ([ReplacedById]);
GO

CREATE INDEX [IX_RefreshTokens_User_ExpiresAt] ON [dbo].[RefreshTokens] ([UserId], [ExpiresAt] DESC) INCLUDE ([RevokedAt]);
GO

CREATE INDEX [IX_Users_Role_Active] ON [dbo].[Users] ([RoleId], [IsActive]) INCLUDE ([FullName], [Email], [PhoneNumber]);
GO

CREATE UNIQUE INDEX [UX_Users_Email] ON [dbo].[Users] ([Email]) WHERE [Email] IS NOT NULL;
GO

CREATE UNIQUE INDEX [UX_Users_PhoneNumber] ON [dbo].[Users] ([PhoneNumber]) WHERE [PhoneNumber] IS NOT NULL;
GO

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261202135359_InitialCreate', N'8.0.19');
GO

COMMIT;
GO

