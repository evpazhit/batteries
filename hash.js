function main()	{

	var link = d3.select("#link");

	d3.select("#login").on('click', () => {

		var name = d3.select("#name").property('value');
		var pass = d3.select("#pass").property('value');
		
		link.selectAll('*').remove();

		fetch(`api/getcsv.php?f=get__hash&name=${to64(name)}&pass=${to64(pass)}`)
		.then(res => res.text())
		.then(l => {

			var wl = window.location;
			var pn = wl.pathname.replace(/index.html/, '');
			console.log(pn);
			var href = `${wl.protocol}//${wl.hostname}${pn}b.html?k=${l.trim()}`;

			link.append('a').attr('href', href).text(href);
		
		});

	});

}


function to64(str)  {
	return btoa( String.fromCodePoint(...new TextEncoder().encode(str))).replaceAll('+','_');
}

function from64(str) {
	return new TextDecoder().decode(Uint8Array.from(atob(str.replaceAll('_', '+')), (m) => m.codePointAt(0)));
}

