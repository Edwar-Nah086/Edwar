<?php
declare(strict_types=1);

// Entrada compatible con servidores PHP; la misma interfaz funciona en
// alojamiento estático (index.html), sin base de datos ni dependencias.
header('Content-Type: text/html; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
readfile(__DIR__ . '/index.html');
