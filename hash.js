function main()	{

	fetch('api/getcsv.php?f=get__hash')
	.then(res => res.text())
	.then(res => {
		res.split('\t').forEach(a => console.log(a));	
	});

}

