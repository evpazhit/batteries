
function admin()	{

	var ratab = d3.select("#retireacc");
	ratab.selectAll('*').remove();
	
	ejected.forEach(e => {

		var tr = ratab.append('tr');
		tr.append('td').classed('flg3', true).text(e);
		tr.append('td').append('button').attr('data-id', e).property('name', 'retire').text('Retire');

	});

	ratab.selectAll('button[name="retire"]').on('click', e => {

		ratab.selectAll('button[name="retire"]').property('disabled', true);
		var acc = e.target.dataset.id;
		sure(d3.select(e.target), () => 
			fetch(`api/getcsv.php?f=del__acc&k=${key}&siteid=${siteid}&acc=${acc}`)
			.then(res => res.text())
			.then( () => load_data()), admin);

	});

	var tab = d3.select("#sitetab");
	tab.selectAll('*').remove();

	function drawname(span, s)	{

		span.append('button').property('name','edit').attr('data-id', s).text('Edit');
		span.append('span').text(sites[s].name);

	}

	Object.keys(sites).forEach(k => {

		var s = sites[k];
		var tr = tab.append('tr');
		
		var span = tr.append('td').append('span');
		drawname(span, k);

		tr.append('td').classed('gray', true).text(k);
		tr.append('td').text(s.total);
		tr.append('td').text(s.inuse);
		tr.append('td').text(s.instor);
		tr.append('td').text(s.total - s.inuse - s.instor);
		tr.append('td').text(s.devices);
		tr.append('td').text(s.boxes);
		tr.append('td')
			.append('button')
			.property('name', 'delete')
			.attr('data-id', k)
			.property('disabled', ! (s.boxes === 0 && s.devices === 0 && s.total === 0))
			.text('Delete');

	});

	function fetchfunc(siteid, name)	{

		fetch(`api/getcsv.php?f=set__sitename&k=${key}&siteid=${siteid}&name=${to64(name)}`)
		.then(res => res.text())
		.then(res => main());

	}

	editname(tab, sites, drawname, admin, fetchfunc);

	tab.selectAll('button[name="delete"]').on('click', e => {

		fetch(`api/getcsv.php?f=del__site&k=${key}&siteid=${e.target.dataset.id}`)
		.then(res => res.text())
		.then(res => main());

	});

}

