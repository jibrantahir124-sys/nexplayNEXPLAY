<?php
// Production uses environment variables only; local development keeps config.php.
if (getenv('NEXPLAY_ENV') === 'production') {
    $password = getenv('DB_PASSWORD');
    if ($password === false || $password === '') throw new RuntimeException('Missing production DB password');
    return ['dsn'=>'mysql:host=db;port=3306;dbname=nexplay;charset=utf8mb4','user'=>'nexplay','password'=>$password,'secure_cookies'=>true];
}
$file=__DIR__.'/config.php';
if (!is_file($file)) throw new RuntimeException('Local config.php missing');
return require $file;
