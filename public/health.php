<?php
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
try{$c=require dirname(__DIR__).'/config/load.php';$db=new PDO($c['dsn'],$c['user'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);$db->query('SELECT 1 FROM games LIMIT 1');echo '{"status":"ok"}';}catch(Throwable $e){http_response_code(503);echo '{"status":"unavailable"}';}
