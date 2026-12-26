export const site = {
  name: 'Infiniti Marretta',
  title: 'CT Infiniti Marretta | Centro de treinamento de lutas',
  description:
    'Boxe, jiu-jitsu, Kosen Judô, nogi e MMA no CT Infiniti Marretta. Disciplina, técnica e evolução constante. Agende sua aula experimental.',
  address: {
    street: 'Av. Benjamin Constant, 1228',
    unit: 'Sala 3',
    district: 'São João',
    city: 'Porto Alegre - RS',
    zip: '90550-001'
  },
  whatsapp: { number: '5551984412425' },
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
  { label: 'Mural', href: '/#mural' },
  { label: 'Contato', href: '#contato' }
] as const
