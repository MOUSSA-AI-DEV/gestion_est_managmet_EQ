<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ControlPlan;
use App\Models\Equipment;
use App\Models\Control;

class DashboardController extends Controller {
    public function index() {
        $overdueQuery = ControlPlan::where(function($q) {
            $q->where('status', 'late')
              ->orWhere(function($sub) {
                  $sub->whereIn('status', ['pending', 'in_progress'])
                      ->where('planned_date', '<', now()->format('Y-m-d'));
              });
        });

        $criticalQuery = Equipment::where('criticality', 'high');

        return response()->json([
            'overdue_plans' => $overdueQuery->count(),
            'critical_equipments' => $criticalQuery->count(),
            'conformity_rate' => Control::where('status', 'conforme')->count() / max(Control::count(), 1) * 100,
            'overdue_plans_list' => $overdueQuery->with('equipment')->take(5)->get(),
            'critical_equipments_list' => $criticalQuery->take(5)->get(),
        ]);
    }
}
