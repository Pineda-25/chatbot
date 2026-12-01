CREATE DATABASE STOREFINAL;
GO
USE STOREFINAL;
GO
CREATE TABLE productos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    categoria NVARCHAR(100) NOT NULL,
    marca NVARCHAR(100) NOT NULL,
    modelo NVARCHAR(150) NOT NULL,
    descripcion NVARCHAR(500) NOT NULL,
    garantia INT NOT NULL CHECK (garantia >= 0),
    stock INT NOT NULL CHECK (stock >= 0),
    fotografia NVARCHAR(500) NULL,
    metodopago NVARCHAR(20) NOT NULL CHECK (metodopago IN (N'efectivo', N'visa')),
    precio DECIMAL(10,2) NOT NULL CHECK (precio >= 0),
    disponible BIT NOT NULL DEFAULT 1
);
GO
CREATE TABLE especificaciones (
    id INT IDENTITY(1,1) PRIMARY KEY,
    idproducto INT NOT NULL,
    especificacion NVARCHAR(100) NOT NULL,
    valor NVARCHAR(255) NOT NULL,
    CONSTRAINT FK_especificaciones_productos FOREIGN KEY (idproducto) REFERENCES productos(id)
);
GO
CREATE TABLE consultados (
    id INT IDENTITY(1,1) PRIMARY KEY,
    idproducto INT NOT NULL,
    fechahora DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_consultados_productos FOREIGN KEY (idproducto) REFERENCES productos(id)
);
GO
SELECT name FROM sys.tables ORDER BY name;
GO
