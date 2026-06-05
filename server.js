const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Simulated route data with environmental metrics
const routeDatabase = {
  routes: [
    {
      id: 1,
      pollution_level: 'low',
      traffic_level: 'low',
      cycling_friendly: true,
      distance_km: 5.2,
      duration_min: 25,
      green_spaces: ['Central Park', 'Riverside Trail'],
      air_quality_index: 45,
      noise_level: 'low'
    },
    {
      id: 2,
      pollution_level: 'medium',
      traffic_level: 'high',
      cycling_friendly: false,
      distance_km: 4.8,
      duration_min: 18,
      green_spaces: [],
      air_quality_index: 85,
      noise_level: 'high'
    },
    {
      id: 3,
      pollution_level: 'low',
      traffic_level: 'medium',
      cycling_friendly: true,
      distance_km: 6.1,
      duration_min: 30,
      green_spaces: ['Oak Avenue', 'Green Belt'],
      air_quality_index: 38,
      noise_level: 'medium'
    },
    {
      id: 4,
      pollution_level: 'very_low',
      traffic_level: 'low',
      cycling_friendly: true,
      distance_km: 7.5,
      duration_min: 35,
      green_spaces: ['Forest Path', 'Lake View Trail', 'Botanical Garden'],
      air_quality_index: 25,
      noise_level: 'very_low'
    }
  ]
};

// Health-based route filtering
function filterByHealthConditions(routes, healthConditions) {
  return routes.map(route => {
    const warnings = [];
    const recommendations = [];

    if (healthConditions.includes('asthma')) {
      if (route.air_quality_index > 50) {
        warnings.push('Higher pollution levels may trigger asthma symptoms');
      }
      if (route.pollution_level === 'low' || route.pollution_level === 'very_low') {
        recommendations.push('Good air quality for asthma-friendly travel');
      }
    }

    if (healthConditions.includes('heart')) {
      if (route.distance_km > 6) {
        warnings.push('Longer distance - consider breaks if walking/cycling');
      }
      if (route.green_spaces.length > 0) {
        recommendations.push('Green spaces provide calming environment');
      }
    }

    if (healthConditions.includes('knee')) {
      if (route.distance_km > 5) {
        warnings.push('Distance may strain knees - consider public transport');
      }
      recommendations.push('Low-impact cycling or driving recommended');
    }

    return {
      ...route,
      health_warnings: warnings,
      health_recommendations: recommendations
    };
  });
}

// Score routes based on eco-preferences
function scoreRoute(route, options) {
  let score = 100;

  if (options.includes('pollution_free')) {
    if (route.pollution_level === 'very_low') score += 30;
    else if (route.pollution_level === 'low') score += 15;
    else if (route.pollution_level === 'medium') score -= 10;
    else score -= 30;
  }

  if (options.includes('low_traffic')) {
    if (route.traffic_level === 'low') score += 25;
    else if (route.traffic_level === 'medium') score += 5;
    else score -= 20;
  }

  if (options.includes('cycling')) {
    if (route.cycling_friendly) score += 20;
    else score -= 40;
  }

  // Bonus for green spaces
  score += route.green_spaces.length * 5;

  // Air quality bonus
  if (route.air_quality_index < 50) score += 15;
  else if (route.air_quality_index > 100) score -= 20;

  return score;
}

app.post('/api/find-route', (req, res) => {
  const { start, destination, options = [], health = [] } = req.body;

  // Filter and score routes
  let routes = [...routeDatabase.routes];

  // Apply health filtering
  if (health.length > 0 && !health.includes('none')) {
    routes = filterByHealthConditions(routes, health);
  }

  // Score each route based on preferences
  const scoredRoutes = routes.map(route => ({
    ...route,
    eco_score: scoreRoute(route, options)
  }));

  // Sort by score (highest first)
  scoredRoutes.sort((a, b) => b.eco_score - a.eco_score);

  // Get top 3 routes
  const topRoutes = scoredRoutes.slice(0, 3);

  // Prepare response
  const response = {
    success: true,
    journey: {
      from: start,
      to: destination,
      date: new Date().toLocaleDateString(),
      preferences: options,
      health_conditions: health.filter(h => h !== 'none')
    },
    recommended_routes: topRoutes.map((route, index) => ({
      rank: index + 1,
      route_id: route.id,
      eco_score: route.eco_score,
      distance: `${route.distance_km} km`,
      estimated_time: `${route.duration_min} minutes`,
      pollution_level: route.pollution_level.replace('_', ' '),
      traffic_level: route.traffic_level,
      air_quality_index: route.air_quality_index,
      air_quality_status: route.air_quality_index < 50 ? 'Good' : route.air_quality_index < 100 ? 'Moderate' : 'Poor',
      cycling_friendly: route.cycling_friendly,
      green_spaces: route.green_spaces,
      noise_level: route.noise_level,
      health_warnings: route.health_warnings || [],
      health_recommendations: route.health_recommendations || [],
      eco_benefits: generateEcoBenefits(route, options)
    })),
    summary: {
      best_route: topRoutes[0].id,
      total_routes_analyzed: routes.length,
      eco_impact: calculateEcoImpact(topRoutes[0])
    }
  };

  res.json(response);
});

function generateEcoBenefits(route, options) {
  const benefits = [];

  if (route.pollution_level === 'very_low' || route.pollution_level === 'low') {
    benefits.push('✓ Clean air route - better for respiratory health');
  }

  if (route.green_spaces.length > 0) {
    benefits.push(`✓ ${route.green_spaces.length} green spaces along the way`);
  }

  if (route.cycling_friendly && options.includes('cycling')) {
    benefits.push('✓ Safe cycling infrastructure available');
  }

  if (route.traffic_level === 'low') {
    benefits.push('✓ Minimal traffic congestion - less emissions');
  }

  if (route.noise_level === 'low' || route.noise_level === 'very_low') {
    benefits.push('✓ Quiet route - peaceful journey');
  }

  return benefits;
}

function calculateEcoImpact(route) {
  const co2Saved = route.pollution_level === 'very_low' ? '2.5 kg' : 
                   route.pollution_level === 'low' ? '1.8 kg' : '0.5 kg';
  
  return {
    estimated_co2_saved: co2Saved,
    trees_equivalent: route.green_spaces.length > 2 ? '3 trees' : '1 tree',
    health_benefit: 'Reduced exposure to air pollutants'
  };
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'running', message: 'EcoRoutes API is active' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🌿 EcoRoutes server running on http://localhost:${PORT}`);
  console.log(`📍 Test endpoint: http://localhost:${PORT}/api/health`);
});
