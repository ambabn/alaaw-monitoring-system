CREATE DATABASE AlaawMonitoringDB;
GO
USE AlaawMonitoringDB;
GO

-- 1. Users Table (DM + 7 EOs)
CREATE TABLE Users (
    id VARCHAR(50) PRIMARY KEY,
    password VARCHAR(100) NOT NULL,
    role VARCHAR(10) NOT NULL,
    name VARCHAR(100) NOT NULL,
    ulb VARCHAR(100) NOT NULL
);

INSERT INTO Users (id, password, role, name, ulb) VALUES
('dm_ambedkarnagar', 'dm@2026', 'DM', 'DM Ma''am (Admin)', 'ALL'),
('eo_akbarpur', 'eo@123', 'EO', 'EO Akbarpur', 'NPP Akbarpur'),
('eo_tanda', 'eo@123', 'EO', 'EO Tanda', 'NPP Tanda'),
('eo_jalalpur', 'eo@123', 'EO', 'EO Jalalpur', 'NPP Jalalpur'),
('eo_kichhauchha', 'eo@123', 'EO', 'EO Kichhauchha', 'NP Kichhauchha'),
('eo_iltifatganj', 'eo@123', 'EO', 'EO Iltifatganj', 'NP Iltifatganj'),
('eo_jahangirganj', 'eo@123', 'EO', 'EO Jahangirganj', 'NP Jahangirganj'),
('eo_rajesultanpur', 'eo@123', 'EO', 'EO Rajesultanpur', 'NP Rajesultanpur');

-- 2. Locations Table
CREATE TABLE Locations (
    id VARCHAR(50) PRIMARY KEY,
    ulb VARCHAR(100) NOT NULL,
    name NVARCHAR(200) NOT NULL,
    gps VARCHAR(100)
);

INSERT INTO Locations (id, ulb, name, gps) VALUES
('akb-1', 'NPP Akbarpur', N'Patel Nagar Chowk', '26.4372° N, 82.5289° E'),
('akb-2', 'NPP Akbarpur', N'Akbarpur Bus Stand', '26.4301° N, 82.5367° E'),
('akb-3', 'NPP Akbarpur', N'District Hospital Gate', '26.4345° N, 82.5412° E'),
('akb-4', 'NPP Akbarpur', N'Railway Station Road', '26.4258° N, 82.5310° E'),
('tnd-1', 'NPP Tanda', N'Tanda Bus Stand', '26.5440° N, 82.6623° E'),
('tnd-2', 'NPP Tanda', N'Thana Chowk', '26.5512° N, 82.6581° E'),
('tnd-3', 'NPP Tanda', N'CHC Hospital Gate', '26.5480° N, 82.6604° E'),
('tnd-4', 'NPP Tanda', N'Powerloom Market', '26.5498° N, 82.6510° E'),
('jlp-1', 'NPP Jalalpur', N'Jalalpur Chauraha', '26.3112° N, 82.7351° E'),
('jlp-2', 'NPP Jalalpur', N'Bus Stand', '26.3140° N, 82.7322° E'),
('jlp-3', 'NPP Jalalpur', N'CHC Gate', '26.3085° N, 82.7398° E'),
('kch-1', 'NP Kichhauchha', N'Dargah Sharif Road', '26.4201° N, 82.7852° E'),
('kch-2', 'NP Kichhauchha', N'Main Market', '26.4184° N, 82.7810° E'),
('kch-3', 'NP Kichhauchha', N'Bus Stand', '26.4220° N, 82.7795° E'),
('ilt-1', 'NP Iltifatganj', N'Main Chowk', '26.5284° N, 82.6121° E'),
('ilt-2', 'NP Iltifatganj', N'Railway Crossing', '26.5301° N, 82.6155° E'),
('jhg-1', 'NP Jahangirganj', N'Main Chowk', '26.3705° N, 82.8912° E'),
('jhg-2', 'NP Jahangirganj', N'CHC', '26.3728° N, 82.8940° E'),
('jhg-3', 'NP Jahangirganj', N'Tehsil Road', '26.3690° N, 82.8885° E'),
('jhg-4', 'NP Jahangirganj', N'Bus Stand', '26.3741° N, 82.8901° E'),
('rjs-1', 'NP Rajesultanpur', N'Main Market', '26.3324° N, 82.9310° E'),
('rjs-2', 'NP Rajesultanpur', N'Thana Gate', '26.3340° N, 82.9345° E'),
('rjs-3', 'NP Rajesultanpur', N'Bus Stand', '26.3302° N, 82.9288° E'),
('rjs-4', 'NP Rajesultanpur', N'Hospital Road', '26.3358° N, 82.9322° E');

-- 3. Records Table
CREATE TABLE Records (
    id VARCHAR(100) PRIMARY KEY,
    record_date VARCHAR(20) NOT NULL,
    loc_id VARCHAR(50) NOT NULL,
    ulb VARCHAR(100) NOT NULL,
    location_name NVARCHAR(200) NOT NULL,
    slot_id VARCHAR(10) NOT NULL,
    upload_time VARCHAR(30) NOT NULL,
    gps VARCHAR(100),
    remarks NVARCHAR(500),
    status VARCHAR(20) DEFAULT 'on-time',
    photo_url NVARCHAR(500),
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (loc_id) REFERENCES Locations(id)
);
GO
