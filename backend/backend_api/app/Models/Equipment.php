<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class Equipment extends Model
{
    use HasFactory;

    protected $table = 'equipments';

    protected $fillable = [
        'reference', 'name', 'family_id', 'criticality', 'control_frequency', 'last_control_date'
    ];

    public function family()
    {
        return $this->belongsTo(Family::class);
    }

    public function controlPlans()
    {
        return $this->hasMany(ControlPlan::class);
    }

    public function controls()
    {
        return $this->hasMany(Control::class);
    }

    public function upcomingPlans()
    {
        return $this->hasMany(ControlPlan::class)->whereIn('status', ['pending', 'in_progress']);
    }

    public function lastControl()
    {
        return $this->hasOne(Control::class)->latestOfMany();
    }

    public function scopeFilter($query, array $filters)
    {
        $query->when($filters['family_id'] ?? null, function ($query, $familyId) {
            $query->where('family_id', $familyId);
        });

        $query->when($filters['criticality'] ?? null, function ($query, $criticality) {
            $query->where('criticality', $criticality);
        });
    }
}
