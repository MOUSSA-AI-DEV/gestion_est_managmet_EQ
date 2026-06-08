<?php

namespace Database\Factories;

use App\Models\Control;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Control>
 */
class ControlFactory extends Factory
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
            'technician_id' => \App\Models\User::factory(),
            'date' => fake()->date(),
            'report' => fake()->paragraph(),
            'status' => fake()->randomElement(['conforme', 'non_conforme']),
            'validated_by' => \App\Models\User::factory(),
        ];
    }
}
