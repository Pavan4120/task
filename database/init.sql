-- Create database
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'todoapp')
BEGIN
    CREATE DATABASE todoapp;
END
GO

USE todoapp;
GO

-- Create todos table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='todos' AND xtype='U')
BEGIN
    CREATE TABLE todos (
        id INT IDENTITY(1,1) PRIMARY KEY,
        title NVARCHAR(100) NOT NULL,
        description NVARCHAR(500),
        status NVARCHAR(20) DEFAULT 'pending',
        priority NVARCHAR(10) DEFAULT 'medium',
        due_date DATETIME,
        created_at DATETIME DEFAULT GETDATE(),
        updated_at DATETIME DEFAULT GETDATE()
    );
END
GO