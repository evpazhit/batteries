
function refresh()	{

	var slots = 0;
	var devid = 0;

	var tab = d3.select("#refreshtab");
	tab.selectAll('*').remove();

	var sel = d3.select("#refsel select");
	sel.selectAll('*').remove();

	Object.keys(devlist).filter(k => devlist[k].flg).forEach(k =>
		sel.append('option').property('value', k).attr('data-id', k).text(`${devlist[k].name} (${devlist[k].slots})`));

	function getslots()	{

		devid = sel.select('option:checked').attr('data-id');
		slots = devlist[devid].slots;
		d3.select("#refsel span:nth-child(3)").text(slots);
		checks();

	}
	getslots();
	sel.on('change', getslots);

	storage.sort( (a,b) => a.date.getTime() - b.date.getTime() ).forEach(s => {

		var days = Math.round((Date.now() - s.date.getTime())/(60*60*24*1000));
		var tr = tab.append('tr');
		tr.append('td').text(s.acc);
		tr.append('td').text(boxlist[s.boxid].name);
		tr.append('td').text(s.slot);
		tr.append('td').text(days);
		tr.append('td').text(s.cap);
		tr.append('td').append('input').attr('type', 'checkbox').attr('data-id', s.acc);

	});

	function checks()	{

		var c = tab.selectAll('input[type="checkbox"]:checked').size();
		d3.select("#refsel span:nth-child(2)").text(c);
		d3.select("#refsel button").property('disabled', ! (c > 0 && c <= slots));

	}

	checks();
	tab.selectAll('input[type="checkbox"]').on('click', checks);

	d3.select("#refsel button").on('click', () => {

		var accs = [];
		tab.selectAll('input[type="checkbox"]:checked').each( (i,j,k) => accs.push(k[j].dataset.id));
		var url = `api/getcsv.php?f=use__acc&k=${key}&siteid=${siteid}&devid=${devid}&accs=${accs.join(',')}`;
		fetch(url).then(load_data);

	});

}

