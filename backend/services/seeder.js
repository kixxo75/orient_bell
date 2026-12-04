const Zone = require('../models/Zone');

const SHOWROOM_ZONES = [
    {
        name: 'Wall Tiles',
        category: 'Wall Tiles',
        tile_size: 'mixed',
        coordinates: { x: 50, y: 50, width: 200, height: 150 },
        color: '#3B82F6'
    },
    {
        name: 'Floor Tiles',
        category: 'Floor Tiles',
        tile_size: 'large',
        coordinates: { x: 300, y: 50, width: 200, height: 150 },
        color: '#10B981'
    },
    {
        name: 'Kitchen Tiles',
        category: 'Kitchen Tiles',
        tile_size: 'small',
        coordinates: { x: 550, y: 50, width: 200, height: 150 },
        color: '#F59E0B'
    },
    {
        name: 'Living Room Tiles',
        category: 'Living Room Tiles',
        tile_size: 'large',
        coordinates: { x: 50, y: 250, width: 200, height: 150 },
        color: '#8B5CF6'
    },
    {
        name: 'Bathroom Tiles',
        category: 'Bathroom Tiles',
        tile_size: 'small',
        coordinates: { x: 300, y: 250, width: 200, height: 150 },
        color: '#EC4899'
    },
    {
        name: 'Elevation Tiles',
        category: 'Elevation Tiles',
        tile_size: 'large',
        coordinates: { x: 550, y: 250, width: 200, height: 150 },
        color: '#EF4444'
    }
];

async function seedZones() {
    try {
        await Zone.deleteMany({});
        const zones = await Zone.insertMany(SHOWROOM_ZONES);
        console.log(`Seeded ${zones.length} showroom zones`);
        return zones;
    } catch (err) {
        console.error('Error seeding zones:', err);
    }
}

module.exports = { seedZones, SHOWROOM_ZONES };
