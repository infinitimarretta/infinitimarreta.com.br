export const site = {
  name: 'Infiniti Marretta',
  title: 'CT Infiniti Marretta | Centro de treinamento de lutas',
  description:
    'Boxe, jiu-jitsu, Kosen Judô, nogi e MMA no CT Infiniti Marretta. Disciplina, técnica e evolução constante. Agende sua aula experimental.',
  address: 'Benjamin Constant, 1228/3',
  whatsapp: { number: '5551984412425', label: '(51) 98441-2425' },
  instagram: {
    gym: 'ct.infiniti.marretta',
    thoughts: 'attitude.planet'
  }
} as const

export const navigation = [
  { label: 'Sobre', href: '/#sobre' },
  { label: 'Modalidades', href: '/#modalidades' },
  { label: 'Horários', href: '/#horarios' },
  { label: 'Professores', href: '/#professores' },
  { label: 'Planos', href: '/#planos' },
  { label: 'Mural', href: '/mural/' },
  { label: 'Contato', href: '#contato' }
] as const
