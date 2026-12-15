<?php
// Non-destructive catalog upgrade. CLI only; no schema changes.
if (PHP_SAPI !== 'cli') exit(1);
$c=require __DIR__.'/../config/load.php';
$db=new PDO($c['dsn'],$c['user'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
$items=json_decode(file_get_contents(__DIR__.'/../public/assets/catalog-real.json'),true,512,JSON_THROW_ON_ERROR);
if(count($items)!==100)throw new RuntimeException('Unexpected catalog size');
$s=$db->prepare('INSERT INTO games(slug,title,genre,description,price,original_price,art,minutes,min_ram,featured) VALUES (?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title),genre=VALUES(genre),description=VALUES(description),min_ram=COALESCE(VALUES(min_ram),min_ram)');
// These are internal demo-credit offers, not real publisher discounts. No invented expiry.
$offers=[1091500=>30,1174180=>35,1551360=>25,1245620=>20,1086940=>20,2050650=>40,367520=>50,1145360=>35,2483190=>15,3764200=>20,1808500=>15,1222680=>50];
$find=$db->prepare('SELECT id,price,original_price,active FROM games WHERE slug=? FOR UPDATE');
$history=$db->prepare('INSERT INTO price_history(game_id,price) VALUES (?,?)');
$change=$db->prepare('UPDATE games SET price=? WHERE id=?');
$db->beginTransaction();try {
 foreach($items as $i=>$g){$id=$g['id'];$slug=(is_int($id)?'steam-':'external-').$id;$price=$g['free']?0:120+($i%5)*30;$s->execute([$slug,$g['title'],$g['genre'],$g['description'],$price,$price,'default',60,$g['ram']??null,$i<8?1:0]);}
 $db->exec("INSERT INTO price_history(game_id,price) SELECT g.id,g.price FROM games g WHERE (g.slug LIKE 'steam-%' OR g.slug LIKE 'external-%') AND NOT EXISTS(SELECT 1 FROM price_history p WHERE p.game_id=g.id)");
 $changed=0;
 foreach($offers as $id=>$pct){$find->execute(['steam-'.$id]);$g=$find->fetch(PDO::FETCH_ASSOC);$find->closeCursor();if(!$g||!$g['active']||(int)$g['price']<=0||(int)$g['price']!==(int)$g['original_price'])continue;$old=(int)$g['price'];$new=max(1,(int)round($old*(100-$pct)/100));if($new>=$old)continue;$change->execute([$new,$g['id']]);$history->execute([$g['id'],$new]);$changed++;}
 $total=(int)$db->query("SELECT COUNT(*) FROM games WHERE active=1 AND (slug LIKE 'steam-%' OR slug LIKE 'external-%')")->fetchColumn();
 $deals=(int)$db->query("SELECT COUNT(*) FROM games WHERE active=1 AND (slug LIKE 'steam-%' OR slug LIKE 'external-%') AND price<original_price")->fetchColumn();
 $db->commit();echo count($items)." catalog records added/updated. Active PC titles: $total. Active demo-credit offers: $deals ($changed newly applied).\nExisting users, purchases, messages, arcade games and account balances retained.\n";
} catch(Throwable $e){$db->rollBack();fwrite(STDERR,$e->getMessage()."\n");exit(1);}
