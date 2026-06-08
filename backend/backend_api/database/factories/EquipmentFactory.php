<?php

namespace Database\Factories;

use App\Models\Equipment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Equipment>
 */
class EquipmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'reference' => 'EQ-' . fake()->unique()->numberBetween(1000, 9999),
            'name' => fake()->words(2, true),
            'family_id' => \App\Models\Family::factory(),
            'criticality' => fake()->randomElement(['low', 'medium', 'high']),
            'control_frequency' => fake()->numberBetween(30, 365),
            'last_control_date' => fake()->optional()->date(),
        ];
    }
}
