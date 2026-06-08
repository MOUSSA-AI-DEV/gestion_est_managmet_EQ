<?php

namespace App\Services;

use App\Models\Equipment;
use App\Models\ControlPlan;
use Carbon\Carbon;

class PlanGeneratorService
{
    /**
     * Génère les plans de contrôle à venir pour tous les équipements qui n'en ont pas en attente.
     * 
     * @return int Nombre de plans générés
     */
    public function generateUpcoming(): int
    {
        $equipments = Equipment::all();
        $generatedCount = 0;

        foreach ($equipments as $equipment) {
            // Vérifier s'il y a déjà un plan en attente ou en cours
            $hasPendingPlan = ControlPlan::where('equipment_id', $equipment->id)
                ->whereIn('status', ['pending', 'in_progress'])
                ->exists();

            if (!$hasPendingPlan) {
                $this->generateNext($equipment);
                $generatedCount++;
            }
        }

        return $generatedCount;
    }

    /**
     * Génère le prochain plan de contrôle pour un équipement spécifique.
     * 
     * @param Equipment $equipment
     * @return ControlPlan
     */
    public function generateNext(Equipment $equipment): ControlPlan
    {
        $lastDate = $equipment->last_control_date 
            ? Carbon::parse($equipment->last_control_date) 
            : $equipment->created_at;

        $nextDate = $lastDate->addMonths($equipment->control_frequency);

        return ControlPlan::create([
            'equipment_id' => $equipment->id,
            'planned_date' => $nextDate->format('Y-m-d'),
            'status' => 'pending',
            'priority' => $equipment->criticality === 'high' ? 'high' : 'medium',
        ]);
    }
}
