
const map = new jsVectorMap({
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

            onRegionClick(event, code) {
                alert('Pays sélectionné : ' + event.target.dataset.name + ' (Code : ' + code + ')'  );
            }
        });
