export interface Theme {
  id: number;
  primaryColor: string;
  secondaryColor: string;
  logo: string | null;
  teamId: string;

  // Relations
  team?: any;
}

export type CreateThemeInput = Omit<Theme, 'id' | 'team'>;
export type UpdateThemeInput = Partial<CreateThemeInput>;
