
function log()	{

	var tab = d3.select("#logstab");
	tab.selectAll('*').remove();

	var ev = [ '', 'Charged', "Put to", "Ejected from" ];

	logs.forEach(l => {

		var tr = tab.append('tr');
		tr.append('td').text(l.date.toLocaleString("ru-ru", {dateStyle: "short", timeStyle: "short" }));
		tr.append('td').text(l.acc);
		tr.append('td').text(ev[l.flg]);
		tr.append('td').text(l.cap ? l.cap : '-');
		tr.append('td').text( l.dev ? devlist[l.dev].name : '-');

	});

}
