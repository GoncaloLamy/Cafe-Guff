function isCoordinateInRange(coordinate, minimum, maximum) {
    return Number.isFinite(coordinate)
        && coordinate >= minimum
        && coordinate <= maximum;
}

function parseCoordinate(value, defaultValue, minimum, maximum) {
    if (value === undefined) {
        return defaultValue;
    }
    if (typeof value !== 'string' || value.trim() === '') {
        return null;
    }

    const coordinate = Number(value);
    return isCoordinateInRange(coordinate, minimum, maximum)
        ? coordinate
        : null;
}

export default function createWeatherController(weatherService) {
    return {
        getWeather: async (req, res) => {
            const latitude = parseCoordinate(req.query.latitude, 55.6861, -90, 90);
            const longitude = parseCoordinate(req.query.longitude, 12.5439, -180, 180);

            if (latitude === null || longitude === null) {
                return res.status(400).json({ error: 'Invalid weather request' });
            }

            const weather = await weatherService.getWeather({
                latitude,
                longitude,
            });
            return res.status(200).json(weather);
        },
    };
}
