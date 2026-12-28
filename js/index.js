async function loadStadiums() {
    const continentFiles = [
        'Africa',
        'Asia',
        'Europe',
        'NorthAmerica',
        'Oceania',
        'SouthAmerica'
    ];

    const stadiums = [];

    for (const continentFile of continentFiles) {
        try {
            const continentResponse = await fetch(`data/Continent/${continentFile}.json`);

            if (!continentResponse.ok) {
                console.warn(`Impossible de charger data/Continent/${continentFile}.json`);
                continue;
            }

            const continentText = await continentResponse.text();

            // Certains fichiers de continents sont actuellement vides.
            if (!continentText.trim()) {
                continue;
            }

            const countries = JSON.parse(continentText);

            for (const country of Object.values(countries)) {
                if (!country || !country.name) {
                    continue;
                }

                // Le continent indiqué dans le pays détermine le dossier des données.
                const countryContinent = country.continent || continentFile;
                const countryFile = country.name.replace(/\\s+/g, '');

                try {
                    const countryResponse = await fetch(
                        `data/${countryContinent}/${countryFile}.json`
                    );

                    // Un pays sans fichier de stades est simplement ignoré.
                    if (!countryResponse.ok) {
                        continue;
                    }

                    const countryText = await countryResponse.text();

                    if (!countryText.trim()) {
                        continue;
                    }

                    const countryStadiums = JSON.parse(countryText);

                    if (!Array.isArray(countryStadiums)) {
                        console.warn(`Le fichier data/${countryContinent}/${countryFile}.json doit contenir un tableau.`);
                        continue;
                    }

                    for (const stadium of countryStadiums) {
                        const latitude = Number(stadium.latitude);
                        const longitude = Number(stadium.longitude);

                        if (
                            Number.isFinite(latitude) &&
                            Number.isFinite(longitude) &&
                            latitude >= -90 &&
                            latitude <= 90 &&
                            longitude >= -180 &&
                            longitude <= 180
                        ) {
                            stadiums.push({
                                ...stadium,
                                latitude,
                                longitude
                            });
                        }
                    }
                } catch (error) {
                    console.error(`Erreur lors du chargement des stades de ${country.name} :`, error);
                }
            }
        } catch (error) {
            console.error(`Erreur lors du chargement du continent ${continentFile} :`, error);
        }
    }

    return stadiums;
}

async function initializeMap() {
    const stadiums = await loadStadiums();

    const markers = stadiums.map(stadium => ({
        name: stadium.name,
        coords: [stadium.latitude, stadium.longitude],
        style: {
            initial: {
                fill: '#ff0000',
                stroke: '#ffffff',
                strokeWidth: 1,
                r: 5
            },
            hover: {
                fill: '#b30000',
                stroke: '#ffffff'
            }
        }
    }));

    new jsVectorMap({
        selector: '#world-map',
        map: 'world',

        backgroundColor: '#ffffff',

        regionStyle: {
            initial: {
                fill: '#f8f9fa',
                stroke: '#adb5bd',
                strokeWidth: 0.7
            },

            hover: {
                fill: '#0d6efd',
                cursor: 'pointer'
            }
        },

        markers,
        markerStyle: {
            initial: {
                fill: '#ff0000',
                stroke: '#ffffff',
                strokeWidth: 1,
                r: 5
            },
            hover: {
                fill: '#b30000',
                stroke: '#ffffff'
            }
        },

        onRegionClick(event, code) {
            alert('Pays sélectionné : ' + event.target.dataset.name + ' (Code : ' + code + ')');
        },

        onMarkerClick(event, index) {
            const stadium = stadiums[index];

            if (!stadium) {
                return;
            }

            alert(
                stadium.name +
                '\\nVille : ' + stadium.location +
                '\\nCapacité : ' + stadium.capacity.toLocaleString('fr-FR') +
                '\\nCatégorie : ' + stadium.category
            );
        }
    });
}

initializeMap();
