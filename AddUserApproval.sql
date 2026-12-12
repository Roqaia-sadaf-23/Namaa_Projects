BEGIN TRANSACTION;
GO

ALTER TABLE [dbo].[Users] ADD [IsApproved] bit NOT NULL DEFAULT (((1)));
GO

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261206185014_AddUserRegistrationApproval', N'8.0.19');
GO

COMMIT;
GO

