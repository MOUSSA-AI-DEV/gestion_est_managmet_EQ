<?php

namespace Database\Factories;

use App\Models\ControlPlan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ControlPlan>
 */
class ControlPlanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'equipment_id' => \App\Models\Equipment::factory(),
            'planned_date' => fake()->dateTimeBetween('now', '+1 year'),
            'status' => fake()->randomElement(['pending', 'in_progress', 'done', 'late']),
            'technician_id' => \App\Models\User::factory(),
            'priority' => fake()->randomElement(['low', 'medium', 'high']),
        ];
    }
}
