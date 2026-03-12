import { NextRequest, NextResponse } from 'next/server';

interface GeolocationRequest {
  latitude: number;
  longitude: number;
}

// Japanese electoral district data (simplified - includes major districts)
const ELECTORAL_DISTRICTS = [
  {
    id: 'hokkaido-1',
    name: '北海道1区',
    bounds: { minLat: 42.8, maxLat: 43.2, minLng: 140.8, maxLng: 141.5 },
  },
  {
    id: 'hokkaido-2',
    name: '北海道2区',
    bounds: { minLat: 42.3, maxLat: 42.8, minLng: 140.5, maxLng: 141.5 },
  },
  {
    id: 'tokyo-1',
    name: '東京1区',
    bounds: { minLat: 35.65, maxLat: 35.75, minLng: 139.70, maxLng: 139.80 },
  },
  {
    id: 'tokyo-2',
    name: '東京2区',
    bounds: { minLat: 35.60, maxLat: 35.70, minLng: 139.65, maxLng: 139.75 },
  },
  {
    id: 'osaka-1',
    name: '大阪1区',
    bounds: { minLat: 34.65, maxLat: 34.75, minLng: 135.50, maxLng: 135.60 },
  },
  {
    id: 'osaka-2',
    name: '大阪2区',
    bounds: { minLat: 34.60, maxLat: 34.70, minLng: 135.45, maxLng: 135.55 },
  },
  {
    id: 'kyoto-1',
    name: '京都1区',
    bounds: { minLat: 35.00, maxLat: 35.10, minLng: 135.70, maxLng: 135.80 },
  },
];

function findDistrict(latitude: number, longitude: number) {
  return ELECTORAL_DISTRICTS.find(district => {
    const { bounds } = district;
    return (
      latitude >= bounds.minLat &&
      latitude <= bounds.maxLat &&
      longitude >= bounds.minLng &&
      longitude <= bounds.maxLng
    );
  });
}

export async function POST(request: NextRequest) {
  try {
    const { latitude, longitude } = (await request.json()) as GeolocationRequest;

    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return NextResponse.json(
        { error: 'Invalid geolocation data' },
        { status: 400 }
      );
    }

    const district = findDistrict(latitude, longitude);

    if (!district) {
      return NextResponse.json(
        { 
          error: 'District not found',
          coordinates: { latitude, longitude },
          message: 'Your location is not in our supported electoral districts yet.'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      district: {
        id: district.id,
        name: district.name,
      },
      coordinates: { latitude, longitude },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('District detection API error:', error);
    return NextResponse.json(
      { error: 'Failed to detect electoral district', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
