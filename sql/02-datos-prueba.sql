USE STOREFINAL;
GO

-- Datos ficticios para probar las búsquedas del chatbot.
SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF EXISTS (SELECT 1 FROM dbo.productos)
    THROW 50001, 'La tabla productos ya tiene datos. Revisa antes de volver a ejecutar el script.', 1;

INSERT INTO dbo.productos
    (categoria, marca, modelo, descripcion, garantia, stock, fotografia, metodopago, precio, disponible)
VALUES
    (N'Computadoras', N'Dell', N'Inspiron 24', N'Computadora todo en uno para trabajo y estudio.', 24, 5, NULL, N'visa', 4500.00, 1),
    (N'Computadoras', N'Lenovo', N'IdeaPad Slim 3', N'Laptop para tareas de oficina y estudio.', 12, 8, NULL, N'visa', 2499.00, 1),
    (N'Computadoras', N'HP', N'Pavilion 15', N'Laptop portátil para trabajo y entretenimiento.', 12, 4, NULL, N'visa', 3299.00, 1),
    (N'Periféricos', N'Logitech', N'M90', N'Mouse básico USB con cable.', 12, 10, NULL, N'efectivo', 65.00, 1),
    (N'Periféricos', N'Logitech', N'K120', N'Teclado USB con distribución en español.', 12, 15, NULL, N'efectivo', 89.00, 1),
    (N'Periféricos', N'Razer', N'DeathAdder Essential', N'Mouse con cable para juegos.', 12, 6, NULL, N'visa', 149.00, 1),
    (N'Monitores', N'Samsung', N'T350 24', N'Monitor de 24 pulgadas para uso general.', 12, 7, NULL, N'visa', 699.00, 1),
    (N'Monitores', N'LG', N'UltraGear 27', N'Monitor de 27 pulgadas para juegos.', 12, 3, NULL, N'visa', 1299.00, 1),
    (N'Audio', N'JBL', N'Tune 520BT', N'Audífonos inalámbricos de uso diario.', 12, 9, NULL, N'efectivo', 199.00, 1),
    (N'Audio', N'Sony', N'WH-CH720N', N'Audífonos inalámbricos con cancelación de ruido.', 12, 2, NULL, N'visa', 499.00, 1),
    (N'Almacenamiento', N'Kingston', N'NV2 1TB', N'Unidad de estado sólido interna.', 36, 11, NULL, N'visa', 289.00, 1),
    (N'Almacenamiento', N'SanDisk', N'Ultra 128GB', N'Memoria USB para almacenamiento portátil.', 12, 0, NULL, N'efectivo', 75.00, 0);

INSERT INTO dbo.especificaciones (idproducto, especificacion, valor)
SELECT p.id, e.especificacion, e.valor
FROM (VALUES
    (N'Dell', N'Inspiron 24', N'RAM', N'16 GB'),
    (N'Dell', N'Inspiron 24', N'Procesador', N'Intel Core i7'),
    (N'Dell', N'Inspiron 24', N'Almacenamiento', N'SSD 1 TB'),
    (N'Dell', N'Inspiron 24', N'Pantalla', N'24 pulgadas'),
    (N'Lenovo', N'IdeaPad Slim 3', N'RAM', N'8 GB'),
    (N'Lenovo', N'IdeaPad Slim 3', N'Procesador', N'Intel Core i5'),
    (N'Lenovo', N'IdeaPad Slim 3', N'Almacenamiento', N'SSD 512 GB'),
    (N'HP', N'Pavilion 15', N'RAM', N'16 GB'),
    (N'HP', N'Pavilion 15', N'Almacenamiento', N'SSD 512 GB'),
    (N'Logitech', N'M90', N'Conexión', N'USB con cable'),
    (N'Logitech', N'M90', N'Sensor', N'Óptico'),
    (N'Logitech', N'K120', N'Conexión', N'USB con cable'),
    (N'Logitech', N'K120', N'Distribución', N'Español'),
    (N'Razer', N'DeathAdder Essential', N'Conexión', N'USB con cable'),
    (N'Razer', N'DeathAdder Essential', N'Sensor', N'Óptico'),
    (N'Samsung', N'T350 24', N'Pantalla', N'24 pulgadas'),
    (N'Samsung', N'T350 24', N'Resolución', N'1920 x 1080'),
    (N'LG', N'UltraGear 27', N'Pantalla', N'27 pulgadas'),
    (N'LG', N'UltraGear 27', N'Resolución', N'2560 x 1440'),
    (N'JBL', N'Tune 520BT', N'Conexión', N'Bluetooth'),
    (N'JBL', N'Tune 520BT', N'Tipo', N'Inalámbricos'),
    (N'Sony', N'WH-CH720N', N'Conexión', N'Bluetooth'),
    (N'Sony', N'WH-CH720N', N'Cancelación de ruido', N'Sí'),
    (N'Kingston', N'NV2 1TB', N'Capacidad', N'1 TB'),
    (N'Kingston', N'NV2 1TB', N'Formato', N'M.2'),
    (N'SanDisk', N'Ultra 128GB', N'Capacidad', N'128 GB'),
    (N'SanDisk', N'Ultra 128GB', N'Conexión', N'USB')
) AS e(marca, modelo, especificacion, valor)
JOIN dbo.productos AS p ON p.marca = e.marca AND p.modelo = e.modelo;

COMMIT TRANSACTION;
GO
