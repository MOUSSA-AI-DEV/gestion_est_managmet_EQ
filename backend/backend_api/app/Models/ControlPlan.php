<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\DatabaseNotification;

class ControlPlan extends Model
{
    use HasFactory;

    protected $fillable = [
        'equipment_id', 'planned_date', 'status', 'technician_id', 'priority'
    ];

    public function equipment()
    {
        return $this->belongsTo(Equipment::class);
    }

    public function technician()
    {
        return $this->belongsTo(User::class, 'technician_id');
    }

    public function notifications()
    {
        return $this->morphMany(DatabaseNotification::class, 'notifiable');
    }

    public function scopeFilter($query, array $filters)
    {
        $query->when($filters['status'] ?? null, function ($query, $status) {
            if ($status === 'late') {
                $query->where(function($q) {
                    $q->where('status', 'late')
                      ->orWhere(function($sub) {
                          $sub->whereIn('status', ['pending', 'in_progress'])
                              ->where('planned_date', '<', now()->format('Y-m-d'));
                      });
                });
            } elseif (str_contains($status, ',')) {
                $statuses = explode(',', $status);
                $query->whereIn('status', $statuses);
            } else {
                $query->where('status', $status);
            }
        });

        $query->when($filters['priority'] ?? null, function ($query, $priority) {
            $query->where('priority', $priority);
        });
    }
}
