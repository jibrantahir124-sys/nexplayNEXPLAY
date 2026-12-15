<?php
// Non-destructive. Add new free browser games; preserve existing prices, IDs and scores.
if (PHP_SAPI !== 'cli') exit(1);
$c=require __DIR__.'/../config/load.php';
$db=new PDO($c['dsn'],$c['user'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
$games=[['drift','Apex Drift','Racing','Change lanes to avoid traffic and survive the circuit.'],['meteor','Meteor Field','Arcade','Fly through the debris field and survive as long as possible.']];
$q=$db->prepare('INSERT INTO games(slug,title,genre,description,price,original_price,art,engine,minutes,min_ram,featured) VALUES (?,?,?,?,0,0,?,?,5,4,0) ON DUPLICATE KEY UPDATE slug=VALUES(slug)');
$db->beginTransaction();try{foreach($games as [$engine,$title,$genre,$description]){$q->execute(['play-'.$engine,$title,$genre,$description,'default',$engine]);}$db->exec("INSERT INTO price_history(game_id,price) SELECT g.id,g.price FROM games g WHERE g.slug IN ('play-drift','play-meteor') AND NOT EXISTS(SELECT 1 FROM price_history p WHERE p.game_id=g.id)");$db->commit();echo 'Arcade upgrade complete. Active browser games: '.$db->query('SELECT COUNT(*) FROM games WHERE active=1 AND engine IS NOT NULL')->fetchColumn().PHP_EOL;}catch(Throwable $e){$db->rollBack();fwrite(STDERR,$e->getMessage().PHP_EOL);exit(1);}
