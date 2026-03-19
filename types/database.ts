export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string
          team_name: string
          team_code: string
          total_budget: number
          spent_budget: number
          points_total: number
          created_at: string
        }
        Insert: {
          id?: string
          team_name: string
          team_code: string
          total_budget?: number
          spent_budget?: number
          points_total?: number
          created_at?: string
        }
        Update: {
          id?: string
          team_name?: string
          team_code?: string
          total_budget?: number
          spent_budget?: number
          points_total?: number
          created_at?: string
        }
      }
      users: {
        Row: {
          id: string
          email: string
          display_name: string
          team_id: string | null
          role: 'admin' | 'participant'
          created_at: string
        }
        Insert: {
          id: string
          email: string
          display_name: string
          team_id?: string | null
          role?: 'admin' | 'participant'
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          display_name?: string
          team_id?: string | null
          role?: 'admin' | 'participant'
          created_at?: string
        }
      }
      ipl_players: {
        Row: {
          id: string
          player_name: string
          ipl_team: string
          role: 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper'
          base_price: number
          recommended_bid: number
          image_url: string | null
          is_sold: boolean
          sold_to_team_id: string | null
          sold_price: number | null
          auction_order: number
          created_at: string
        }
        Insert: {
          id?: string
          player_name: string
          ipl_team: string
          role: 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper'
          base_price?: number
          recommended_bid?: number
          image_url?: string | null
          is_sold?: boolean
          sold_to_team_id?: string | null
          sold_price?: number | null
          auction_order: number
          created_at?: string
        }
        Update: {
          id?: string
          player_name?: string
          ipl_team?: string
          role?: 'Batsman' | 'Bowler' | 'All-rounder' | 'Wicket-keeper'
          base_price?: number
          recommended_bid?: number
          image_url?: string | null
          is_sold?: boolean
          sold_to_team_id?: string | null
          sold_price?: number | null
          auction_order?: number
          created_at?: string
        }
      }
      auction_sessions: {
        Row: {
          id: string
          status: 'waiting' | 'active' | 'paused' | 'completed'
          current_player_id: string | null
          current_highest_bid: number | null
          current_highest_team_id: string | null
          bid_timer_end: string | null
          timer_duration: number
          created_at: string
        }
        Insert: {
          id?: string
          status?: 'waiting' | 'active' | 'paused' | 'completed'
          current_player_id?: string | null
          current_highest_bid?: number | null
          current_highest_team_id?: string | null
          bid_timer_end?: string | null
          timer_duration?: number
          created_at?: string
        }
        Update: {
          id?: string
          status?: 'waiting' | 'active' | 'paused' | 'completed'
          current_player_id?: string | null
          current_highest_bid?: number | null
          current_highest_team_id?: string | null
          bid_timer_end?: string | null
          timer_duration?: number
          created_at?: string
        }
      }
      bids: {
        Row: {
          id: string
          auction_session_id: string
          player_id: string
          team_id: string
          bid_amount: number
          created_at: string
        }
        Insert: {
          id?: string
          auction_session_id: string
          player_id: string
          team_id: string
          bid_amount: number
          created_at?: string
        }
        Update: {
          id?: string
          auction_session_id?: string
          player_id?: string
          team_id?: string
          bid_amount?: number
          created_at?: string
        }
      }
      match_scores: {
        Row: {
          id: string
          match_name: string
          match_date: string
          created_at: string
        }
        Insert: {
          id?: string
          match_name: string
          match_date: string
          created_at?: string
        }
        Update: {
          id?: string
          match_name?: string
          match_date?: string
          created_at?: string
        }
      }
      player_match_performance: {
        Row: {
          id: string
          match_score_id: string
          player_id: string
          runs_scored: number
          wickets_taken: number
          maidens: number
          is_hatrick: boolean
          is_century: boolean
          is_duck: boolean
          runs_given: number
          points_earned: number
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          match_score_id: string
          player_id: string
          runs_scored?: number
          wickets_taken?: number
          maidens?: number
          is_hatrick?: boolean
          is_century?: boolean
          is_duck?: boolean
          runs_given?: number
          points_earned?: number
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          match_score_id?: string
          player_id?: string
          runs_scored?: number
          wickets_taken?: number
          maidens?: number
          is_hatrick?: boolean
          is_century?: boolean
          is_duck?: boolean
          runs_given?: number
          points_earned?: number
          notes?: string | null
          created_at?: string
        }
      }
    }
  }
}
