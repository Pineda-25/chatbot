USE STOREFINAL;
GO

-- Catálogo ficticio adicional para las demostraciones de la tienda.
SET XACT_ABORT ON;
BEGIN TRANSACTION;

DECLARE @productos TABLE (
    categoria NVARCHAR(100), marca NVARCHAR(100), modelo NVARCHAR(150),
    descripcion NVARCHAR(500), garantia INT, stock INT, metodopago NVARCHAR(20),
    precio DECIMAL(10,2), disponible BIT
);

INSERT INTO @productos VALUES
(N'Computadoras', N'Asus', N'Vivobook 15', N'Laptop para oficina, estudio y navegación.', 12, 7, N'visa', 2199.00, 1),
(N'Computadoras', N'Acer', N'Aspire 5', N'Laptop para trabajo de oficina y videollamadas.', 12, 5, N'visa', 2699.00, 1),
(N'Computadoras', N'Dell', N'Latitude 3440', N'Laptop para oficina y trabajo remoto.', 12, 4, N'visa', 3199.00, 1),
(N'Computadoras', N'Lenovo', N'ThinkPad E14', N'Laptop para oficina y trabajo portátil.', 12, 3, N'visa', 3799.00, 1),
(N'Computadoras', N'HP', N'Laptop 15', N'Laptop para estudio, oficina y tareas cotidianas.', 12, 8, N'visa', 1999.00, 1),
(N'Computadoras', N'Asus', N'TUF Gaming A15', N'Laptop para juegos y entretenimiento.', 12, 2, N'visa', 4899.00, 1),
(N'Computadoras', N'Lenovo', N'ThinkCentre M70', N'Computadora de escritorio para oficina.', 12, 4, N'visa', 2399.00, 1),
(N'Periféricos', N'Microsoft', N'Bluetooth Mouse', N'Mouse inalámbrico para oficina.', 12, 12, N'efectivo', 119.00, 1),
(N'Periféricos', N'Logitech', N'M185', N'Mouse inalámbrico para trabajo y estudio.', 12, 14, N'efectivo', 79.00, 1),
(N'Periféricos', N'Logitech', N'MK295', N'Teclado y mouse inalámbricos para oficina.', 12, 6, N'visa', 179.00, 1),
(N'Monitores', N'HP', N'P24h', N'Monitor de 24 pulgadas para oficina.', 12, 5, N'visa', 749.00, 1),
(N'Monitores', N'AOC', N'24B2', N'Monitor de 24 pulgadas para trabajo y estudio.', 12, 8, N'visa', 579.00, 1),
(N'Impresoras', N'Epson', N'EcoTank L3250', N'Impresora multifuncional para hogar y oficina.', 12, 3, N'visa', 899.00, 1),
(N'Impresoras', N'HP', N'Smart Tank 520', N'Impresora multifuncional para documentos.', 12, 4, N'visa', 799.00, 1),
(N'Audio', N'JBL', N'Go 3', N'Parlante Bluetooth portátil.', 12, 8, N'efectivo', 159.00, 1),
(N'Audio', N'Logitech', N'H390', N'Audífonos con micrófono para videollamadas.', 12, 9, N'efectivo', 149.00, 1),
(N'Almacenamiento', N'Kingston', N'Exodia 64GB', N'Memoria USB para archivos y documentos.', 12, 20, N'efectivo', 35.00, 1),
(N'Almacenamiento', N'Western Digital', N'My Passport 2TB', N'Disco externo para guardar archivos.', 24, 5, N'visa', 369.00, 1);

INSERT INTO dbo.productos (categoria, marca, modelo, descripcion, garantia, stock, fotografia, metodopago, precio, disponible)
SELECT categoria, marca, modelo, descripcion, garantia, stock, NULL, metodopago, precio, disponible
FROM @productos AS nuevo
WHERE NOT EXISTS (SELECT 1 FROM dbo.productos p WHERE p.marca = nuevo.marca AND p.modelo = nuevo.modelo);

DECLARE @detalles TABLE (marca NVARCHAR(100), modelo NVARCHAR(150), especificacion NVARCHAR(100), valor NVARCHAR(255));
INSERT INTO @detalles VALUES
(N'Asus', N'Vivobook 15', N'RAM', N'8 GB'), (N'Asus', N'Vivobook 15', N'Almacenamiento', N'SSD 512 GB'), (N'Asus', N'Vivobook 15', N'Pantalla', N'15.6 pulgadas'),
(N'Acer', N'Aspire 5', N'RAM', N'8 GB'), (N'Acer', N'Aspire 5', N'Almacenamiento', N'SSD 512 GB'), (N'Acer', N'Aspire 5', N'Pantalla', N'15.6 pulgadas'),
(N'Dell', N'Latitude 3440', N'RAM', N'16 GB'), (N'Dell', N'Latitude 3440', N'Almacenamiento', N'SSD 512 GB'), (N'Dell', N'Latitude 3440', N'Pantalla', N'14 pulgadas'),
(N'Lenovo', N'ThinkPad E14', N'RAM', N'16 GB'), (N'Lenovo', N'ThinkPad E14', N'Almacenamiento', N'SSD 512 GB'), (N'Lenovo', N'ThinkPad E14', N'Pantalla', N'14 pulgadas'),
(N'HP', N'Laptop 15', N'RAM', N'8 GB'), (N'HP', N'Laptop 15', N'Almacenamiento', N'SSD 256 GB'), (N'HP', N'Laptop 15', N'Pantalla', N'15.6 pulgadas'),
(N'Asus', N'TUF Gaming A15', N'RAM', N'16 GB'), (N'Asus', N'TUF Gaming A15', N'Almacenamiento', N'SSD 512 GB'), (N'Asus', N'TUF Gaming A15', N'Pantalla', N'15.6 pulgadas'),
(N'Lenovo', N'ThinkCentre M70', N'RAM', N'8 GB'), (N'Lenovo', N'ThinkCentre M70', N'Almacenamiento', N'SSD 512 GB'),
(N'Microsoft', N'Bluetooth Mouse', N'Conexión', N'Bluetooth'), (N'Logitech', N'M185', N'Conexión', N'USB inalámbrico'),
(N'Logitech', N'MK295', N'Conexión', N'USB inalámbrico'), (N'Logitech', N'MK295', N'Contenido', N'Teclado y mouse'),
(N'HP', N'P24h', N'Pantalla', N'24 pulgadas'), (N'HP', N'P24h', N'Resolución', N'1920 x 1080'),
(N'AOC', N'24B2', N'Pantalla', N'24 pulgadas'), (N'AOC', N'24B2', N'Resolución', N'1920 x 1080'),
(N'Epson', N'EcoTank L3250', N'Funciones', N'Impresión, copia y escaneo'), (N'Epson', N'EcoTank L3250', N'Conexión', N'USB y Wi-Fi'),
(N'HP', N'Smart Tank 520', N'Funciones', N'Impresión, copia y escaneo'), (N'HP', N'Smart Tank 520', N'Conexión', N'USB'),
(N'JBL', N'Go 3', N'Conexión', N'Bluetooth'), (N'Logitech', N'H390', N'Conexión', N'USB'), (N'Logitech', N'H390', N'Micrófono', N'Integrado'),
(N'Kingston', N'Exodia 64GB', N'Capacidad', N'64 GB'), (N'Kingston', N'Exodia 64GB', N'Conexión', N'USB'),
(N'Western Digital', N'My Passport 2TB', N'Capacidad', N'2 TB'), (N'Western Digital', N'My Passport 2TB', N'Conexión', N'USB');

INSERT INTO dbo.especificaciones (idproducto, especificacion, valor)
SELECT p.id, d.especificacion, d.valor
FROM @detalles AS d
JOIN dbo.productos AS p ON p.marca = d.marca AND p.modelo = d.modelo
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.especificaciones e
    WHERE e.idproducto = p.id AND e.especificacion = d.especificacion
);

COMMIT TRANSACTION;
GO
