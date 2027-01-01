// Everyone whose work appears on our site and the sample sites. Add a line here whenever a photo is added.
// Authors and licences checked against Wikimedia Commons on 2027-01-01.
const cc = (kind, v) => [`CC ${kind.toUpperCase()} ${v}`, `https://creativecommons.org/licenses/${kind}/${v}/`];
const zero = ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'];
const wiki = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
// [picture, what it shows, who made it, [licence, its page], file on Wikimedia Commons]
export const photos = [
  ['oven.jpg', 'Baker at a wood-fired oven', 'Øyvind Holmstad', cc('by-sa', '4.0'), 'Pizza baker woman stone oven 2.jpg'],
  ['room.jpg', 'Restaurant dining room', 'Wilfredo Rodríguez (Wilfredor)', zero, "Restaurant in Place D'Youville, Quebec City.jpg"],
  ['paella.jpg', 'Paella over a fire', 'Jebulon', zero, 'Cooking a paella.jpg'],
  ['curry.jpg', 'Prawn curry', 'Jubair1985', cc('by-sa', '4.0'), 'Bangladeshi Prawn Curry.jpg'],
  ['dish-pizza.webp', 'Pizza Margherita', 'Lombroso', cc('by-sa', '4.0'), 'Pizza Margherita ().JPG'],
  ['dish-flatbread.webp', 'Flatbread', 'Shisma', cc('by', '4.0'), 'Flatbread on counter 2.jpg'],
  ['dish-pear.webp', 'Pear in red wine', 'Véronique Pagnier', ['Public domain'], 'Poire au vin.JPG'],
  ['jellyfish.webp', 'Jellyfish', 'Luc Viatour', cc('by-sa', '3.0'), '02-Meduses-Chrysaora fuscescens-Nausicaa-07-2024-Luc-Viatour.jpg'],
  ['ins-house.jpg', 'Brick family house', 'Shuvaev', cc('by-sa', '3.0'), 'The Kelly Family House in East Falls, Philadelphia.JPG'],
  ['ins-street.jpg', 'Building on a sunny street', 'Tim Evanson', cc('by-sa', '2.0'), 'East side - Baxter Hotel - Bozeman Montana - 2013-070-09.jpg'],
  ['edu-room.jpg', 'Training room', 'Shoodho', cc('by-sa', '4.0'), 'Art & feminism Botswana Training session 2023 participants.jpg'],
  ['edu-pair.jpg', 'Two people at a laptop', 'Saintfevrier', cc('by-sa', '4.0'), 'Kefalonia Wild Flora project students in computer lab.jpg'],
  ['edu-craft.jpg', 'Craft table in a studio', 'AchillesPen', cc('by-sa', '4.0'), 'Ariyarn Shop and Studio Craft Table Interior in Park Ridge, IL.jpg'],
  ['edu-lab.jpg', 'Computer lab', 'Mbrickn', cc('by', '4.0'), 'Social Distancing in a Computer Lab.jpg'],
].map(([file, shows, who, [licence, terms], source]) => ({ src: `/photos/${file}`, shows, who, licence, terms, source: wiki(source) }));
// Not photos: free 3D models and the glass effect
export const others = [
  ['Fonts', 'Their designers, through Google Fonts', 'SIL Open Font License', 'https://openfontlicense.org'],
  ['3D models in our house and suitcase scenes', 'James Ray Cock, Kirill Sannikov, Maximilian Schuster, MP, Rico Cilliers and Rob Tuytel, from Poly Haven', 'CC0', 'https://polyhaven.com/models'],
  ['Liquid glass effect', 'Charles Liu', 'MIT licence', 'https://github.com/LemonFace0309/charles-skills'],
];
