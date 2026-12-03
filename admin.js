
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
	Object.keys(sites).forEach(k => {

		var s = sites[k];
		var tr = tab.append('tr');
		tr.append('td').text(s.name);
		tr.append('td').text(k);
		tr.append('td').text(s.total);
		tr.append('td').text(s.inuse);
		tr.append('td').text(s.instor);
		tr.append('td').text(s.total - s.inuse - s.instor);
		tr.append('td').text(s.boxes);
		tr.append('td').text(s.devices);
		tr.append('td')
			.append('button')
			.property('name', 'delete')
			.attr('data-id', k)
			.property('disabled', ! (s.boxes === 0 && s.devices === 0 && s.total === 0))
			.text('Delete');

	});

}

