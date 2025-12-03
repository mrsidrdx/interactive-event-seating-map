// Script to generate venue.json with ~15,000 seats
const fs = require('fs');
const path = require('path');

const STATUSES = ['available', 'reserved', 'sold', 'held'];
const STATUS_WEIGHTS = [0.7, 0.1, 0.15, 0.05]; // 70% available, 10% reserved, 15% sold, 5% held

function getRandomStatus() {
  const rand = Math.random();
  let cumulative = 0;
  for (let i = 0; i < STATUSES.length; i++) {
    cumulative += STATUS_WEIGHTS[i];
    if (rand < cumulative) return STATUSES[i];
  }
  return 'available';
}

function generateVenue() {
  const venue = {
    venueId: "arena-01",
    name: "Metropolis Arena",
    map: { width: 1200, height: 900 },
    priceTiers: {
      "1": { price: 250, label: "VIP Front Row", color: "#8B5CF6" },
      "2": { price: 175, label: "Premium", color: "#EC4899" },
      "3": { price: 120, label: "Standard Plus", color: "#3B82F6" },
      "4": { price: 75, label: "Standard", color: "#10B981" },
      "5": { price: 45, label: "Economy", color: "#F59E0B" }
    },
    sections: []
  };

  const centerX = 600;
  const centerY = 450;
  const stageWidth = 200;
  const stageHeight = 80;

  // Generate sections in a semi-circular arena layout with 15,000+ seats
  const sectionConfigs = [
    // Lower bowl sections (closer to stage, higher price)
    { id: 'A', label: 'Lower Bowl A', startAngle: -60, endAngle: -20, innerRadius: 100, outerRadius: 180, rows: 12, seatsPerRow: 40, priceTier: 1 },
    { id: 'B', label: 'Lower Bowl B', startAngle: -20, endAngle: 20, innerRadius: 100, outerRadius: 180, rows: 12, seatsPerRow: 45, priceTier: 1 },
    { id: 'C', label: 'Lower Bowl C', startAngle: 20, endAngle: 60, innerRadius: 100, outerRadius: 180, rows: 12, seatsPerRow: 40, priceTier: 1 },
    
    // Mid-lower sections
    { id: 'D', label: 'Lower Left', startAngle: -90, endAngle: -60, innerRadius: 100, outerRadius: 180, rows: 12, seatsPerRow: 35, priceTier: 2 },
    { id: 'E', label: 'Lower Right', startAngle: 60, endAngle: 90, innerRadius: 100, outerRadius: 180, rows: 12, seatsPerRow: 35, priceTier: 2 },
    
    // Extended lower sections
    { id: 'F', label: 'Lower Extended A', startAngle: -105, endAngle: -90, innerRadius: 100, outerRadius: 180, rows: 12, seatsPerRow: 30, priceTier: 2 },
    { id: 'G', label: 'Lower Extended B', startAngle: 90, endAngle: 105, innerRadius: 100, outerRadius: 180, rows: 12, seatsPerRow: 30, priceTier: 2 },
    
    // Middle bowl sections
    { id: 'H', label: 'Middle Bowl A', startAngle: -70, endAngle: -25, innerRadius: 200, outerRadius: 300, rows: 16, seatsPerRow: 50, priceTier: 2 },
    { id: 'I', label: 'Middle Bowl B', startAngle: -25, endAngle: 25, innerRadius: 200, outerRadius: 300, rows: 16, seatsPerRow: 55, priceTier: 2 },
    { id: 'J', label: 'Middle Bowl C', startAngle: 25, endAngle: 70, innerRadius: 200, outerRadius: 300, rows: 16, seatsPerRow: 50, priceTier: 2 },
    
    // Side sections middle
    { id: 'K', label: 'Middle Left', startAngle: -105, endAngle: -70, innerRadius: 200, outerRadius: 300, rows: 16, seatsPerRow: 40, priceTier: 3 },
    { id: 'L', label: 'Middle Right', startAngle: 70, endAngle: 105, innerRadius: 200, outerRadius: 300, rows: 16, seatsPerRow: 40, priceTier: 3 },
    
    // Extended middle sections
    { id: 'M', label: 'Middle Extended A', startAngle: -120, endAngle: -105, innerRadius: 200, outerRadius: 300, rows: 16, seatsPerRow: 35, priceTier: 3 },
    { id: 'N', label: 'Middle Extended B', startAngle: 105, endAngle: 120, innerRadius: 200, outerRadius: 300, rows: 16, seatsPerRow: 35, priceTier: 3 },
    
    // Upper bowl sections
    { id: 'O', label: 'Upper Bowl A', startAngle: -75, endAngle: -30, innerRadius: 320, outerRadius: 400, rows: 16, seatsPerRow: 55, priceTier: 3 },
    { id: 'P', label: 'Upper Bowl B', startAngle: -30, endAngle: 30, innerRadius: 320, outerRadius: 400, rows: 16, seatsPerRow: 60, priceTier: 3 },
    { id: 'Q', label: 'Upper Bowl C', startAngle: 30, endAngle: 75, innerRadius: 320, outerRadius: 400, rows: 16, seatsPerRow: 55, priceTier: 3 },
    
    // Upper side sections
    { id: 'R', label: 'Upper Left', startAngle: -115, endAngle: -75, innerRadius: 320, outerRadius: 400, rows: 16, seatsPerRow: 45, priceTier: 4 },
    { id: 'S', label: 'Upper Right', startAngle: 75, endAngle: 115, innerRadius: 320, outerRadius: 400, rows: 16, seatsPerRow: 45, priceTier: 4 },
    
    // Extended upper sections
    { id: 'T', label: 'Upper Extended A', startAngle: -130, endAngle: -115, innerRadius: 320, outerRadius: 400, rows: 16, seatsPerRow: 40, priceTier: 4 },
    { id: 'U', label: 'Upper Extended B', startAngle: 115, endAngle: 130, innerRadius: 320, outerRadius: 400, rows: 16, seatsPerRow: 40, priceTier: 4 },
    
    // Nosebleed sections
    { id: 'V', label: 'Balcony A', startAngle: -80, endAngle: -35, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 58, priceTier: 4 },
    { id: 'W', label: 'Balcony B', startAngle: -35, endAngle: 35, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 65, priceTier: 4 },
    { id: 'X', label: 'Balcony C', startAngle: 35, endAngle: 80, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 58, priceTier: 4 },
    
    // Extended balcony sections
    { id: 'Y', label: 'Balcony Extended A', startAngle: -95, endAngle: -80, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 50, priceTier: 5 },
    { id: 'Z', label: 'Balcony Extended B', startAngle: 80, endAngle: 95, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 50, priceTier: 5 },
    
    // Far side balcony
    { id: 'AA', label: 'Balcony Left', startAngle: -120, endAngle: -95, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 48, priceTier: 5 },
    { id: 'AB', label: 'Balcony Right', startAngle: 95, endAngle: 120, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 48, priceTier: 5 },
    
    // Extended far side
    { id: 'AC', label: 'Balcony Far Left', startAngle: -135, endAngle: -120, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 45, priceTier: 5 },
    { id: 'AD', label: 'Balcony Far Right', startAngle: 120, endAngle: 135, innerRadius: 420, outerRadius: 480, rows: 12, seatsPerRow: 45, priceTier: 5 },
  ];

  let totalSeats = 0;

  sectionConfigs.forEach(config => {
    const section = {
      id: config.id,
      label: config.label,
      transform: { x: 0, y: 0, scale: 1 },
      rows: []
    };

    const angleRange = config.endAngle - config.startAngle;
    const radiusStep = (config.outerRadius - config.innerRadius) / config.rows;

    for (let rowIdx = 0; rowIdx < config.rows; rowIdx++) {
      const row = {
        index: rowIdx + 1,
        seats: []
      };

      const radius = config.innerRadius + rowIdx * radiusStep;
      const seatsInRow = config.seatsPerRow + Math.floor(rowIdx * 0.5); // More seats in outer rows
      
      for (let seatIdx = 0; seatIdx < seatsInRow; seatIdx++) {
        const angleProgress = seatIdx / (seatsInRow - 1);
        const angle = config.startAngle + angleProgress * angleRange;
        const angleRad = (angle * Math.PI) / 180;
        
        // Flip Y to have stage at top
        const x = Math.round(centerX + radius * Math.sin(angleRad));
        const y = Math.round(centerY - radius * Math.cos(angleRad));

        const seat = {
          id: `${config.id}-${rowIdx + 1}-${String(seatIdx + 1).padStart(2, '0')}`,
          col: seatIdx + 1,
          x: x,
          y: y,
          priceTier: config.priceTier,
          status: getRandomStatus()
        };

        row.seats.push(seat);
        totalSeats++;
      }

      section.rows.push(row);
    }

    venue.sections.push(section);
  });

  console.log(`Generated ${totalSeats} seats across ${venue.sections.length} sections`);
  
  return venue;
}

const venue = generateVenue();
const outputPath = path.join(__dirname, '..', 'public', 'venue.json');
fs.writeFileSync(outputPath, JSON.stringify(venue, null, 2));
console.log(`Venue data written to ${outputPath}`);
