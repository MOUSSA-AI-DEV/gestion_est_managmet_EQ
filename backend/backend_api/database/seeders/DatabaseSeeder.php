<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Family;
use App\Models\Equipment;
use App\Models\ControlPlan;
use App\Models\Control;
use App\Models\Controle;


class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Roles
        $roles = ['Admin', 'Planificateur', 'Technicien', 'Consultant'];
        foreach ($roles as $roleName) {
            \App\Models\Role::create(['name' => $roleName]);
        }

        // 2. Create Default Admin User (Observer will assign Admin role)
        \App\Models\User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@admin.com',
            'password' => bcrypt('password'),
        ]);

        // 3. Create Technicians
        $technicianRole = Role::where('name', 'Technicien')->first();
        $technicians = User::factory(5)->create([
            'role_id' => $technicianRole->id,
        ]);

        // 4. Create Families and Equipments
        $families = Family::factory(5)->create();

        $families->each(function ($family) use ($technicians) {
            $equipments = Equipment::factory(3)->create([
                'family_id' => $family->id,
            ]);

            // 5. Create Control Plans and Controls for each equipment
            $equipments->each(function ($equipment) use ($technicians) {
                // Control Plans
                ControlPlan::factory(2)->create([
                    'equipment_id' => $equipment->id,
                    'technician_id' => $technicians->random()->id,
                ]);

                // Past Controls
                Control::factory(3)->create([
                    'equipment_id' => $equipment->id,
                    'technician_id' => $technicians->random()->id,
                    'validated_by' => User::first()->id, // Admin validates
                ]);
            });
        });
    }
}
