const express = require('express');
const { asyncHandler } = require('../utils/asyncHandler');
const env = require('../config/env');
const { ApiError } = require('../utils/apiError');

const router = express.Router();

async function googleGet(path, params) {
  if (!env.googleMapsApiKey) {
    throw new ApiError(503, 'Google Maps API-Key ist nicht konfiguriert.');
  }

  const url = new URL(`https://maps.googleapis.com/maps/api/${path}`);
  Object.entries({ ...params, key: env.googleMapsApiKey, language: 'de', region: 'de' }).forEach(
    ([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    }
  );

  const response = await fetch(url);
  if (!response.ok) {
    throw new ApiError(502, 'Google Maps Anfrage ist fehlgeschlagen.');
  }

  return response.json();
}

router.get(
  '/autocomplete',
  asyncHandler(async (req, res) => {
    const input = String(req.query.input || '');
    if (input.length < 2) {
      return res.json({ predictions: [] });
    }

    const data = await googleGet('place/autocomplete/json', {
      input,
      components: 'country:de',
      location: '49.1989,8.1186',
      radius: 25000
    });

    res.json({
      predictions: (data.predictions || []).map((item) => ({
        placeId: item.place_id,
        description: item.description,
        mainText: item.structured_formatting?.main_text,
        secondaryText: item.structured_formatting?.secondary_text
      }))
    });
  })
);

router.get(
  '/place/:placeId',
  asyncHandler(async (req, res) => {
    const data = await googleGet('place/details/json', {
      place_id: req.params.placeId,
      fields: 'formatted_address,geometry,name'
    });

    res.json({
      place: {
        placeId: req.params.placeId,
        address: data.result?.formatted_address,
        name: data.result?.name,
        lat: data.result?.geometry?.location?.lat,
        lng: data.result?.geometry?.location?.lng
      }
    });
  })
);

router.get(
  '/distance',
  asyncHandler(async (req, res) => {
    const data = await googleGet('distancematrix/json', {
      origins: req.query.origin,
      destinations: req.query.destination,
      mode: 'driving',
      units: 'metric'
    });

    const element = data.rows?.[0]?.elements?.[0];
    res.json({
      distanceMeters: element?.distance?.value || null,
      durationSeconds: element?.duration?.value || null,
      distanceText: element?.distance?.text || null,
      durationText: element?.duration?.text || null
    });
  })
);

module.exports = router;
