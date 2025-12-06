-- Create TodoDB database
CREATE DATABASE TodoDB;
GO

USE TodoDB;
GO

-- Create todos table
CREATE TABLE todos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    title NVARCHAR(100) NOT NULL,
    description NVARCHAR(500),
    status NVARCHAR(20) NOT NULL DEFAULT 'pending',
    priority NVARCHAR(20) NOT NULL DEFAULT 'medium',
    due_date DATETIME,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT chk_status CHECK (status IN ('pending', 'in-progress', 'completed')),
    CONSTRAINT chk_priority CHECK (priority IN ('low', 'medium', 'high'))
);
GO

-- Create indexes for performance
CREATE INDEX idx_todos_status ON todos(status);
CREATE INDEX idx_todos_priority ON todos(priority);
CREATE INDEX idx_todos_created_at ON todos(created_at);
CREATE INDEX idx_todos_due_date ON todos(due_date);
GO

-- Create trigger for updated_at
CREATE TRIGGER trg_todos_update
ON todos
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE todos
    SET updated_at = GETDATE()
    FROM todos t
    INNER JOIN inserted i ON t.id = i.id;
END;
GO

-- Insert sample data
INSERT INTO todos (title, description, status, priority, due_date) VALUES
('Complete project proposal', 'Finish the project proposal document with all requirements', 'pending', 'high', DATEADD(day, 3, GETDATE())),
('Team meeting', 'Weekly team sync up meeting', 'completed', 'medium', GETDATE()),
('Code review', 'Review pull requests from junior developers', 'in-progress', 'high', DATEADD(day, 1, GETDATE())),
('Update documentation', 'Update API documentation with new endpoints', 'pending', 'low', DATEADD(day, 7, GETDATE())),
('Bug fix', 'Fix critical bug in authentication module', 'pending', 'high', DATEADD(day, 1, GETDATE())),
('Client demo', 'Prepare for client demo next week', 'in-progress', 'medium', DATEADD(day, 5, GETDATE()));
GO

PRINT 'Database TodoDB created successfully with sample data!';