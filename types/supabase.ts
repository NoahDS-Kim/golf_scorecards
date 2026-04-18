export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      players: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      courses: {
        Row: {
          id: string;
          name: string;
          location: string | null;
          naver_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          location?: string | null;
          naver_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          location?: string | null;
          naver_url?: string | null;
          created_at?: string;
        };
      };
      rounds: {
        Row: {
          id: string;
          course_id: string | null;
          played_at: string;
          notes: string | null;
          photo_url: string | null;
          par_per_hole: number[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id?: string | null;
          played_at: string;
          notes?: string | null;
          photo_url?: string | null;
          par_per_hole?: number[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string | null;
          played_at?: string;
          notes?: string | null;
          photo_url?: string | null;
          par_per_hole?: number[] | null;
          created_at?: string;
        };
      };
      delete_requests: {
        Row: {
          id: string;
          round_id: string;
          token: string;
          expires_at: string;
          used: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          round_id: string;
          token: string;
          expires_at: string;
          used?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          round_id?: string;
          token?: string;
          expires_at?: string;
          used?: boolean;
          created_at?: string;
        };
      };
      round_scores: {
        Row: {
          id: string;
          round_id: string;
          player_id: string;
          hole_scores: number[];
          total_score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          round_id: string;
          player_id: string;
          hole_scores: number[];
          total_score: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          round_id?: string;
          player_id?: string;
          hole_scores?: number[];
          total_score?: number;
          created_at?: string;
        };
      };
      course_holes: {
        Row: {
          id: string;
          course_id: string;
          hole_number: number;
          par: number;
        };
        Insert: {
          id?: string;
          course_id: string;
          hole_number: number;
          par: number;
        };
        Update: {
          id?: string;
          course_id?: string;
          hole_number?: number;
          par?: number;
        };
      };
    };
  };
}

// Helper types
export type Player = Database["public"]["Tables"]["players"]["Row"];
export type Course = Database["public"]["Tables"]["courses"]["Row"];
export type Round = Database["public"]["Tables"]["rounds"]["Row"];
export type RoundScore = Database["public"]["Tables"]["round_scores"]["Row"];
export type CourseHole = Database["public"]["Tables"]["course_holes"]["Row"];

export interface RoundWithDetails extends Round {
  courses: Course | null;
  round_scores: (RoundScore & { players: Player })[];
}

export interface PlayerStats {
  player: Player;
  totalRounds: number;
  avgScore: number | null;
  bestScore: number | null;
  worstScore: number | null;
  top8Average: number | null;
  eagles: number;
  birdies: number;
  pars: number;
  bogeys: number;
  doubles: number;
  others: number;
}
