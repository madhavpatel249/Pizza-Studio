/**
 * Pizza Studio - Real-time Interactive Pizza Visualizer
 */

class PizzaVisualizer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.toppingsContainer = null;
    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="pizza-plate" id="pizzaPlate">
        <div class="pizza-crust" id="pizzaCrust">
          <div class="pizza-sauce" id="pizzaSauce">
            <div class="pizza-cheese" id="pizzaCheese">
              <div id="pizzaToppingsLayer" style="position: absolute; width: 100%; height: 100%;"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.plate = document.getElementById('pizzaPlate');
    this.crust = document.getElementById('pizzaCrust');
    this.sauce = document.getElementById('pizzaSauce');
    this.cheese = document.getElementById('pizzaCheese');
    this.toppingsLayer = document.getElementById('pizzaToppingsLayer');
  }

  update(orderState) {
    if (!orderState) return;

    // 1. Size scaling
    const sizeScales = {
      'small': 0.82,
      'medium': 0.92,
      'large': 1.0,
      'extra large': 1.08,
      'x-large': 1.08
    };
    const scale = sizeScales[(orderState.size || 'large').toLowerCase()] || 1.0;
    this.plate.style.transform = `scale(${scale})`;

    // 2. Crust styling
    const crustType = (orderState.crust || 'hand-tossed').toLowerCase();
    if (crustType.includes('thin')) {
      this.crust.style.borderWidth = '5px';
      this.crust.style.borderColor = '#c5834f';
    } else if (crustType.includes('deep')) {
      this.crust.style.borderWidth = '14px';
      this.crust.style.borderColor = '#99582a';
    } else if (crustType.includes('gluten')) {
      this.crust.style.borderWidth = '8px';
      this.crust.style.borderColor = '#d4a373';
    } else {
      // Hand tossed
      this.crust.style.borderWidth = '9px';
      this.crust.style.borderColor = '#b06d44';
    }

    // 3. Sauce styling
    const sauceType = (orderState.sauce || 'marinara').toLowerCase();
    if (sauceType.includes('white') || sauceType.includes('alfredo')) {
      this.sauce.style.background = '#fefae0';
    } else if (sauceType.includes('pesto')) {
      this.sauce.style.background = '#606c38';
    } else if (sauceType.includes('bbq')) {
      this.sauce.style.background = '#7f1d1d';
    } else {
      this.sauce.style.background = '#d63031';
    }

    // 4. Render Toppings
    this.renderToppings(orderState.toppings || []);
  }

  renderToppings(toppingsList) {
    this.toppingsLayer.innerHTML = '';
    if (!toppingsList || toppingsList.length === 0) return;

    const basePositions = [
      { r: 16, a: 0 },
      { r: 16, a: 120 },
      { r: 16, a: 240 },
      { r: 35, a: 30 },
      { r: 35, a: 90 },
      { r: 35, a: 150 },
      { r: 35, a: 210 },
      { r: 35, a: 270 },
      { r: 35, a: 330 },
      { r: 8, a: 0 }
    ];

    const centerOffset = 52; // center of 104px cheese disc

    toppingsList.forEach((topping, toppingIdx) => {
      const normTopping = topping.toLowerCase().trim();
      let toppingClass = '';

      if (normTopping.includes('pepperoni')) toppingClass = 'topping-pepperoni';
      else if (normTopping.includes('mushroom')) toppingClass = 'topping-mushroom';
      else if (normTopping.includes('onion')) toppingClass = 'topping-onion';
      else if (normTopping.includes('sausage')) toppingClass = 'topping-sausage';
      else if (normTopping.includes('olive')) toppingClass = 'topping-olive';
      else if (normTopping.includes('pepper')) toppingClass = 'topping-pepper';
      else if (normTopping.includes('bacon')) toppingClass = 'topping-sausage';
      else toppingClass = 'topping-pepperoni';

      // Pick staggered subset of positions for each topping
      const angleOffset = (toppingIdx * 45 * Math.PI) / 180;
      basePositions.forEach((pos, idx) => {
        if ((idx + toppingIdx) % 2 === 0) {
          const rad = ((pos.a * Math.PI) / 180) + angleOffset;
          const x = centerOffset + pos.r * Math.cos(rad) - 7;
          const y = centerOffset + pos.r * Math.sin(rad) - 7;

          const el = document.createElement('div');
          el.className = `topping-element ${toppingClass}`;
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
          el.style.transform = `scale(0.2) rotate(${idx * 37}deg)`;
          
          this.toppingsLayer.appendChild(el);

          // Animate entry pop
          setTimeout(() => {
            el.style.transform = `scale(1) rotate(${idx * 37}deg)`;
          }, 30 * idx);
        }
      });
    });
  }
}

window.PizzaVisualizer = PizzaVisualizer;
