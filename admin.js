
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

}

