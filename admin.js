
function admin()	{

	var acclist = d3.select("#retireacc");
	acclist.selectAll('*').remove();

	ejected.forEach(e => {

		acclist.append('span').classed('retireid', true).text(e);

	});

	acclist.selectAll('span').on('click', e => {

		var acc = e.target.textContent;
		fetch(`api/getcsv.php?f=del__acc&siteid=${siteid}&acc=${acc}`)
		.then(res => res.text())
		.then( () => load_data() );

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

		tr.append('td').text(k);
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

		fetch(`api/getcsv.php?f=set__sitename&siteid=${siteid}&name=${to64(name)}`)
		.then(res => res.text())
		.then(res => main());

	}

	editname(tab, sites, drawname, admin, fetchfunc);

	tab.selectAll('button[name="delete"]').on('click', e => {

		fetch('api/getcsv.php?f=del__site&siteid=' + e.target.dataset.id)
		.then(res => res.text())
		.then(res => main());

	});

}

