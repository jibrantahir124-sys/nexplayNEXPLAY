<?php
if (PHP_SAPI !== 'cli' || getenv('NEXPLAY_ENV') !== 'production') exit(1);
$c=require __DIR__.'/../config/load.php';
$db=null;
for ($i=0;$i<40;$i++) {
    try {$db=new PDO($c['dsn'],$c['user'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]); $db->query('SELECT 1 FROM games LIMIT 1'); break;}
    catch (Throwable $e) {$db=null; sleep(2);}
}
if (!$db) {fwrite(STDERR,"Database or schema not ready. Check NEXPLAY database logs and credentials.\n");exit(1);}
// Recover safely from a partially completed first seed; do not reapply promotions on ordinary redeploys.
$real=(int)$db->query("SELECT COUNT(*) FROM games WHERE slug LIKE 'steam-%' OR slug LIKE 'external-%'")->fetchColumn();
$arcade=(int)$db->query("SELECT COUNT(*) FROM games WHERE slug LIKE 'play-%'")->fetchColumn();
if ($real<100 || $arcade<10) {
    foreach (['seed.php','upgrade_catalog.php','upgrade_arcade.php'] as $script) {
        passthru(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/'.$script),$code);
        if ($code!==0) exit($code);
    }
}
// Fail early if a previously initialized DB is missing newer schema tables.
foreach (['tournaments','tournament_entries','gifts','direct_messages'] as $table) $db->query('SELECT 1 FROM '.$table.' LIMIT 1');
echo "NEXPLAY database ready.\n";
