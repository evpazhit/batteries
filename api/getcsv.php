<?php

header('Content-type: text/csv');
header("Cache-control: private");

require 'config.php';

foreach ($_GET as $k => $v)     {

	if(preg_match('/[^0-9a-z_-]/', $k) ||
		preg_match('/[^0-9A-Za-z =\/\-\+],/', $v))

	die("Oops: $k, $v");

}


$db = pg_pconnect($DBCONNECT)
	or die("could not connect to DB\n");

$rows = array();

if( preg_match('/^(get|add|del|use|set)__/', $_GET['f']) )
	$f = $_GET['f'];
else
	die("func?");

$key = strtolower($_GET['k']);

if($f != 'get__hash')	{
	
	if(strlen($key) != 10)
		die("key?");

	if($f != 'get__sites' && $f != 'add__site' && $f != 'get__sitestat') {

		$res = pg_fetch_row(pg_query_params($db, "select 1 from sites where siteid=$1 and key=$2", array($_GET['siteid'], $key)));
		if($res[0] != "1")
			die("site?");

	}

}

$f();

echo implode($rows);


function get__sites()	{

	global $db, $rows, $key;
	usleep(50000);	# 50 ms
	$rows = pg_copy_to($db, "(" . "select siteid,name,flg from sites where flg=1 and key='$key' order by 1" . ")", chr(9));

}

function get__sitestat()	{

	global $db, $rows, $key;
	usleep(50000);	# 50 ms
	$rows = pg_copy_to($db, "(" . "

with 
	tab1 as (select siteid,count(*) as devices from devices where flg=1 group by 1),
	tab2 as (select siteid,count(*) as boxes from boxes group by 1),
	tab3 as (select siteid,count(distinct accid) as total from log group by 1),
	tab4 as (select siteid,count(*) as inuse from usage group by 1),
	tab5 as (select siteid,count(*) as instor from storage group by 1)
select 
	siteid,
	name,
	devices,
	boxes,
	total,
	inuse,
	instor
from sites 
left join tab1 using (siteid)
left join tab2 using (siteid)
left join tab3 using (siteid)
left join tab4 using (siteid)
left join tab5 using (siteid)
where sites.flg=1 and sites.key='$key'

	" . ")", chr(9));

}



function add__site()		{

	global $db, $rows, $key;

	pg_query_params($db, 'insert into sites(name,flg,key) values($1,1,$2) on conflict do nothing', array($_GET['name'], $key));

}

function del__site()	{

	global $db, $key;
	$siteid = $_GET['siteid'];

	pg_query_params($db, 'update sites set flg=0 where siteid=$1 and key=$2', array($siteid, $key));

}


function del__box()	{

	global $db;
	$siteid = $_GET['siteid'];
	$boxid = $_GET['boxid'];

	pg_query_params($db, 'delete from boxes where siteid=$1 and boxid=$2', array($siteid, $boxid));

}

function get__storage()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];

	$rows = pg_copy_to($db, "(" . "select accid,boxid,slot,cap,date from storage where siteid=$siteid" . ")", chr(9));

}

function get__boxes()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];

	$rows = pg_copy_to($db, "(" . "select boxid,slots,name from boxes where siteid=$siteid" . ")", chr(9));

}

function get__devices()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];

	$rows = pg_copy_to($db, "(" . "select devid,name,slots,flg from devices where siteid=$siteid" . ")", chr(9));

}

function get__usage()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];

	$rows = pg_copy_to($db, "(" . "select date,devid,accid from usage where siteid=$siteid" . ")", chr(9));

}

function get__ejected()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];

	$rows = pg_copy_to($db, "(" . "
		with tab as (
			select distinct on (accid) date,accid,devid,flg,cap 
			from log 
			where siteid=$siteid 
			order by accid,date desc
		) select 
			accid 
		from tab 
		where flg=3
	" . ")", chr(9));

}

function get__accs()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];

	$rows = pg_copy_to($db, "(" . "select distinct accid from log where siteid=$siteid order by 1" . ")", chr(9));

}

function get__log()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];

	$rows = pg_copy_to($db, "(" . "select date,flg,accid,devid,cap from log where siteid=$siteid order by 1 desc" . ")", chr(9));

}

function add__tostorage()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];
	$acc  = $_GET['acc'];
	$boxid = $_GET['boxid'];
	$slot = $_GET['slot'];
	$cap  = $_GET['cap'];
	$date = $_GET['date'];
	if($date == 'now')
		$date = 'now()';
	else
		$date = "'$date'";

	pg_query($db, "begin");
	pg_query_params($db, 'insert into storage(siteid,date,accid,slot,cap,boxid)
		values($1,'.$date.',$2,$3,$4,$5)', array($siteid,$acc,$slot,$cap,$boxid));
	pg_query($db, "delete from usage where siteid=$siteid and accid=$acc");
	pg_query_params($db, 'insert into log(siteid,date,devid,accid,flg,cap) 
		values($1,$2,NULL,$3,1,$4)', array($siteid,$date,$acc,$cap));
	pg_query($db, "commit");

}

function del__ejected()	{

	global $db;
	$siteid = $_GET['siteid'];
	$devid  = $_GET['devid'];

	pg_query($db, "begin");
	pg_query($db, "insert into log(siteid,date,devid,accid,flg,cap) 
		select siteid,now(),devid,accid,3,0 from usage where siteid=$siteid and devid=$devid");
	pg_query($db, "delete from usage where siteid=$siteid and devid=$devid");
	pg_query($db, "commit");

}

function del__acc()	{

	global $db;
	$siteid = $_GET['siteid'];
	$accid = $_GET['acc'];

	pg_query($db, "delete from log where siteid=$siteid and accid=$accid");

}

function set__sitename()	{

	global $db;
	$siteid = $_GET['siteid'];
	$name = $_GET['name'];

	pg_query_params($db, 'update sites set name=$1 where siteid=$2', array($name, $siteid));

}

function add__toboxes()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];
	$name = $_GET['name'];
	$slots = $_GET['slots'];

	pg_query_params($db, 'insert into boxes(siteid,name,slots) values($1,$2,$3)', 
		array($siteid, $name, $slots));

}

function set__devname()	{

	global $db;
	$siteid = $_GET['siteid'];
	$devid = $_GET['devid'];
	$name = $_GET['name'];

	pg_query_params($db, 'update devices set name=$1 where siteid=$2 and devid=$3',
		array($name, $siteid, $devid));

}

function set__retired()	{

	global $db;
	$siteid = $_GET['siteid'];
	$devid = $_GET['devid'];

	pg_query_params($db, 'update devices set flg=0 where siteid=$1 and devid=$2',
		array($siteid, $devid));

}

function set__boxname()	{

	global $db;
	$siteid = $_GET['siteid'];
	$boxid = $_GET['boxid'];
	$name = $_GET['name'];

	pg_query_params($db, 'update boxes set name=$1 where siteid=$2 and boxid=$3',
		array($name, $siteid, $boxid));

}

function add__todevices()	{

	global $db, $rows;
	$siteid = $_GET['siteid'];
	$name = $_GET['name'];
	$slots = $_GET['slots'];

	pg_query_params($db, 'insert into devices(siteid,name,slots,flg) values($1,$2,$3,1)', 
		array($siteid, $name, $slots));

}

function use__acc()	{

	global $db;

	$siteid = $_GET['siteid'];
	$devid = $_GET['devid'];
	$accs = $_GET['accs'];

	pg_query($db, "begin");
	foreach(preg_split('/,/', $accs) as $acc)	{
		
		pg_query_params($db, 'insert into usage(siteid,date,devid,accid) values($1,CURRENT_DATE,$2,$3)',
			array($siteid, $devid, $acc));
		pg_query_params($db, 'insert into log(siteid,date,devid,accid,flg,cap) values($1,now(),$2,$3::smallint,2,
			(select cap from storage where siteid=$1 and accid=$3)
			)',
			array($siteid, $devid, $acc));
		pg_query_params($db, 'delete from storage where siteid=$1 and accid=$2',
			array($siteid, $acc));
	}
	pg_query($db, "commit");

}

function get__hash()	{

	global $db, $rows, $SECRETKEY;
	$name = $_GET['name'];
	$pass = $_GET['pass'];

	usleep(50000);	# 50 ms
	$rows[] = substr(str_replace(array("l","1","0","O"), "", base_convert(hash_hmac('sha256', $name.'+'.$pass, $SECRETKEY, false), 16, 36)), 0, 10);

}

?>

