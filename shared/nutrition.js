export function recommendedTargetWeight(goal, weight) {
  if (goal === 'lose') return Math.max(30, Math.round(weight * 0.95))
  if (goal === 'gain') return Math.min(250, Math.round(weight * 1.03))
  return weight
}

export function targets(p) {
  const weight = Number(p.weight) || 68
  const age = Number(p.age) || 28
  const height = Number(p.height) || 170
  const goal = ['lose', 'keep', 'gain'].includes(p.goal) ? p.goal : 'keep'
  const targetWeight = Math.min(250, Math.max(30, Number(p.targetWeight) || recommendedTargetWeight(goal, weight)))
  const weeks = Math.min(52, Math.max(4, Number(p.weeks) || 12))
  const bmr = 10 * weight + 6.25 * height - 5 * age + (p.sex === 'm' ? 5 : p.sex === 'f' ? -161 : -78)
  const activityFactors = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 }
  const activity = p.activity in activityFactors ? p.activity : 'moderate'
  const youthEnergy = sex => {
    const factors = sex === 'm'
      ? { sedentary: 1, light: 1.13, moderate: 1.26, active: 1.42 }
      : { sedentary: 1, light: 1.16, moderate: 1.31, active: 1.56 }
    const pa = factors[activity]
    return sex === 'm'
      ? 88.5 - 61.9 * age + pa * (26.7 * weight + 903 * height / 100) + 25
      : 135.3 - 30.8 * age + pa * (10 * weight + 934 * height / 100) + 25
  }
  const maintenance = age < 18
    ? (p.sex === 'o' ? (youthEnergy('f') + youthEnergy('m')) / 2 : youthEnergy(p.sex))
    : bmr * activityFactors[activity]
  const kgChange = goal === 'lose' ? Math.max(0, weight - targetWeight) : goal === 'gain' ? Math.max(0, targetWeight - weight) : 0
  const requestedChange = kgChange * 7700 / (weeks * 7)
  const adjustmentCap = goal === 'lose' ? Math.min(500, maintenance * 0.2) : Math.min(300, maintenance * 0.1)
  const adjustment = age < 18 ? 0 : goal === 'lose' ? -Math.min(adjustmentCap, requestedChange) : goal === 'gain' ? Math.min(adjustmentCap, requestedChange) : 0
  const kcal = Math.round(age < 18 ? maintenance : Math.max(1300, maintenance + adjustment))
  const protein = Math.round(weight * (age < 18 ? 1.2 : goal === 'keep' ? 1.4 : 1.6))
  const fat = Math.round(kcal * 0.27 / 9)
  const mealsPerDay = Math.min(5, Math.max(1, Number(p.mealsPerDay) || 3))
  const mealBase = Math.floor(kcal / mealsPerDay)
  const mealRemainder = kcal % mealsPerDay
  const mealCalories = Array.from({ length: mealsPerDay }, (_, i) => mealBase + (i < mealRemainder ? 1 : 0))
  return {
    kcal,
    protein,
    fat,
    carbs: Math.round((kcal - protein * 4 - fat * 9) / 4),
    water: Math.min(16, Math.max(6, Math.round(weight * 33 / 250))),
    perMeal: Math.round(kcal / mealsPerDay),
    mealCalories
  }
}
