import type { InterestId, Question, SubjectId } from "@/content/curriculum"

function early(
  id: string,
  subject: SubjectId,
  topicId: string,
  interest: InterestId,
  factId: string,
  prompt: string,
  choices: string[],
  answer: string,
  explanation: string,
): Question {
  return {
    id,
    subject,
    topicId,
    yearMin: 0,
    yearMax: 2,
    interests: [interest],
    factId,
    prompt,
    choices,
    answer,
    explanation,
  }
}

export const EXTRA_EARLY_QUESTIONS: Question[] = [
  early("sx-m7", "maths", "operations", "soccer", "soccer-eleven", "1 player and 1 player. How many?", ["1", "2", "11"], "2", "1 + 1 = 2. A full team still needs 11 players on the field."),
  early("sx-m8", "maths", "number", "soccer", "soccer-goal", "Which is more, 7 or 3?", ["7", "3", "They are the same"], "7", "7 is more than 3. A full-size goal is about 7 metres wide."),
  early("sx-e7", "english", "reading", "soccer", "soccer-eleven", "Read this.\n\nMia has the ball. She passes to Sam.\n\nWho has the ball first?", ["Mia", "Sam", "The goal"], "Mia", "The first sentence says Mia has the ball. A team has 11 players."),
  early("sx-c7", "science", "materials", "soccer", "soccer-ball", "The ball is filled with air. Air is what?", ["A gas", "A rock", "A plant"], "A gas", "Air is a gas. The ball itself weighs about 410 to 450 grams."),
  early("sx-c8", "science", "physical", "soccer", "gravity-kick", "You stop a rolling ball with your foot. What did you do?", ["A push against the ball", "Turn off gravity", "Make the ball living"], "A push against the ball", "Stopping the ball is a push the other way. Gravity still pulls it down."),

  early("dx-m7", "maths", "operations", "dinosaurs", "triceratops", "1 horn and 2 horns. How many?", ["2", "3", "4"], "3", "1 + 2 = 3. Triceratops had three horns."),
  early("dx-m8", "maths", "number", "dinosaurs", "triceratops", "Which is less, 3 or 6?", ["3", "6", "They are the same"], "3", "3 is less than 6. A Triceratops had 3 horns."),
  early("dx-e7", "english", "spelling", "dinosaurs", "fossil", "Which word rhymes with dig?", ["pig", "bone", "egg"], "pig", "Dig and pig end with ig. People dig carefully near fossils."),
  early("dx-e8", "english", "reading", "dinosaurs", "birds", "Read this.\n\nA hen is a bird. Birds are living dinosaurs.\n\nIs a hen a bird?", ["Yes", "No", "A hen is a rock"], "Yes", "The first sentence says a hen is a bird."),
  early("dx-c7", "science", "living", "dinosaurs", "birds", "Which one can be a living dinosaur today?", ["A bird", "A toy car", "A fossil bone"], "A bird", "Birds are living dinosaurs. The big non-bird dinosaurs are gone."),
  early("dx-c8", "science", "materials", "dinosaurs", "fossil", "A fossil bone is hard. Which word fits?", ["Hard", "Like juice", "Like a song"], "Hard", "Bone and rock fossils are hard materials. They are not alive."),

  early("px-m7", "maths", "operations", "space", "planets", "5 and 3. How many?", ["7", "8", "9"], "8", "5 + 3 = 8. There are 8 planets."),
  early("px-m8", "maths", "number", "space", "planets", "Which is less, 8 or 10?", ["8", "10", "They are the same"], "8", "8 is less than 10. There are 8 planets, not 10."),
  early("px-e7", "english", "spelling", "space", "planets", "Which word rhymes with sun?", ["fun", "moon", "star"], "fun", "Sun and fun end with un. The Sun is a star."),
  early("px-e8", "english", "reading", "space", "moon", "Read this.\n\nThe Moon is in the sky. It is not a star.\n\nWhat is in the sky in this story?", ["The Moon", "A boot", "A dog"], "The Moon", "The first sentence says the Moon is in the sky."),
  early("px-c7", "science", "earth", "space", "earth-spin", "The Sun lights your side of Earth. What do you call that time?", ["Day", "Midnight", "A secret"], "Day", "Day is when your side faces the Sun. Earth spins to make night as well."),
  early("px-c8", "science", "materials", "space", "moon", "The Moon is rocky. Rock is what?", ["A solid", "A feeling", "A rhyme"], "A solid", "Rock is a solid material. The Moon is about 384,400 km from Earth."),

  early("ax-m7", "maths", "operations", "animals", "joey", "2 and 1. How many?", ["2", "3", "4"], "3", "2 + 1 = 3. A joey is still much smaller than a grown kangaroo."),
  early("ax-m8", "maths", "number", "animals", "koala", "Which is more, 2 or 4?", ["2", "4", "They are the same"], "4", "4 is more than 2. A koala has 2 ears, and 4 is a bigger count."),
  early("ax-e7", "english", "spelling", "animals", "joey", "Which spelling is hop?", ["hop", "ohp", "hpo"], "hop", "Hop is h-o-p. Kangaroos hop."),
  early("ax-e8", "english", "reading", "animals", "platypus", "Read this.\n\nA platypus has fur. It lays eggs too.\n\nWhat covers a platypus?", ["Fur", "Scales only", "Paper"], "Fur", "The first sentence says fur. It is still a mammal that lays eggs."),
  early("ax-c7", "science", "living", "animals", "whale", "A blue whale lives in the sea. Is it living?", ["Yes", "No", "Only at night"], "Yes", "A blue whale is an animal, the largest known, about 30 metres long."),
  early("ax-c8", "science", "physical", "animals", "joey", "How can you see a kangaroo?", ["With your eyes", "With your elbows", "With your hair"], "With your eyes", "Seeing uses your eyes. A joey starts about 2.5 cm long."),

  early("ux-m7", "maths", "operations", "music", "strings", "4 and 2. How many?", ["5", "6", "8"], "6", "4 + 2 = 6. A guitar has 6 strings and a violin has 4."),
  early("ux-m8", "maths", "number", "music", "strings", "Which is less, 4 or 6?", ["4", "6", "They are the same"], "4", "4 is less than 6. A violin has fewer strings than a guitar."),
  early("ux-e7", "english", "spelling", "music", "piano", "Which word rhymes with key?", ["tree", "drum", "tap"], "tree", "Key and tree end with the ee sound. Piano keys are black and white."),
  early("ux-e8", "english", "reading", "music", "sound", "Read this.\n\nA drum can be loud. You hear it with your ears.\n\nWhat can be loud?", ["A drum", "A colour", "A smell"], "A drum", "The first sentence says a drum can be loud. Sound is vibration."),
  early("ux-c7", "science", "physical", "music", "sound", "A quiet song and a loud drum. What are you using?", ["Your hearing", "Your taste", "Your nose only"], "Your hearing", "Loud and quiet are sounds. You hear vibrations with your ears."),
  early("ux-c8", "science", "materials", "music", "didgeridoo", "A didgeridoo is often made of wood. Wood is what?", ["A material", "A planet", "A liquid like juice"], "A material", "Wood is a material. The sound starts when the player's lips vibrate."),

  early("bx-m7", "maths", "operations", "blocks", "stack", "1 block and 3 blocks. How many?", ["3", "4", "5"], "4", "1 + 3 = 4. A Minecraft stack can hold many more: 64."),
  early("bx-m8", "maths", "number", "blocks", "stack", "Which is more, 5 or 1?", ["5", "1", "They are the same"], "5", "5 is more than 1. You count past 1 to reach 5."),
  early("bx-e7", "english", "reading", "blocks", "stack", "Read this.\n\nNed stacks 3 blocks. The stack is small.\n\nHow many blocks does Ned stack?", ["3", "10", "64"], "3", "The story says 3 blocks. A full game stack holds 64."),
  early("bx-e8", "english", "spelling", "blocks", "day-cycle", "Which spelling is day?", ["day", "dae", "dy"], "day", "Day is d-a-y. A real day is about 24 hours. A Minecraft day is 20 minutes."),
  early("bx-c7", "science", "earth", "blocks", "day-cycle", "Which is a real reason for night?", ["Your side of Earth faces away from the Sun", "The blocks turn the Sun off", "A button in a game"], "Your side of Earth faces away from the Sun", "Earth spins. A game day of 20 minutes is only a picture of day and night."),
  early("bx-c8", "science", "physical", "blocks", "stack", "You pull a block toward you. What is that?", ["A pull", "A colour", "A fossil"], "A pull", "A pull brings something closer. A push sends it away."),

  early("cx-m7", "maths", "number", "cricket", "over", "Which comes just after 5?", ["4", "6", "7"], "6", "5 then 6. An over has 6 balls."),
  early("cx-m8", "maths", "operations", "cricket", "over", "1 run and 1 run. How many runs?", ["1", "2", "6"], "2", "1 + 1 = 2. An over is still 6 balls, a different count."),
  early("cx-e7", "english", "reading", "cricket", "over", "Read this.\n\nThe bowler has the ball. She runs in.\n\nWho has the ball?", ["The bowler", "The cloud", "The pad"], "The bowler", "The first sentence says the bowler has the ball. An over is 6 balls."),
  early("cx-e8", "english", "spelling", "cricket", "over", "Which word rhymes with run?", ["sun", "bat", "pad"], "sun", "Run and sun end with un."),
  early("cx-c7", "science", "physical", "cricket", "swing", "You catch a ball. Your hands stop it. What is that?", ["A push from your hands", "Gravity turning off", "The ball becoming a plant"], "A push from your hands", "Stopping the ball is a push. Air can also push a ball so it curves."),
  early("cx-c8", "science", "earth", "cricket", "swing", "Clouds cover the Sun and rain falls. What is that?", ["Rainy weather", "A fossil", "A rhyme"], "Rainy weather", "Rain is weather. Players still feel the air push on the ball."),

  early("fx-m7", "maths", "operations", "afl", "scoring", "6 and 0. How many points?", ["0", "6", "7"], "6", "6 + 0 = 6. A goal with no behind is 6 points."),
  early("fx-m8", "maths", "number", "afl", "scoring", "Which is more, 1 or 4?", ["1", "4", "They are the same"], "4", "4 is more than 1. A behind is only 1 point, and a goal is 6."),
  early("fx-e7", "english", "reading", "afl", "afl-shape", "Read this.\n\nThe ball is oval. Kim kicks it.\n\nWhat shape is the ball?", ["Oval", "Square", "A triangle"], "Oval", "The first sentence says oval. That shape makes the bounce tricky."),
  early("fx-e8", "english", "spelling", "afl", "scoring", "Which word rhymes with ball?", ["fall", "kick", "goal"], "fall", "Ball and fall end with all. A goal is worth 6 points."),
  early("fx-c7", "science", "physical", "afl", "afl-shape", "You pull a jumper toward you. What is that?", ["A pull", "An oval", "A cloud"], "A pull", "A pull brings something closer. The ball's oval shape is a separate fact."),
  early("fx-c8", "science", "materials", "afl", "afl-shape", "The goal post is hard wood or metal. It is what?", ["A solid", "A liquid", "Alive"], "A solid", "Posts keep their shape, so they are solid. The ball is a solid too, and it is oval."),

  early("wx-m7", "maths", "operations", "swimming", "thorpe", "2 and 3. How many?", ["4", "5", "6"], "5", "2 + 3 = 5. Ian Thorpe won 5 Olympic gold medals."),
  early("wx-m8", "maths", "number", "swimming", "pool", "Which is more, a count of 1 or a count of 4?", ["1", "4", "They are the same"], "4", "4 is more than 1. Four laps of a long pool is a longer swim than one lap."),
  early("wx-e7", "english", "reading", "swimming", "pool", "Read this.\n\nSam jumps in the pool. The water is cool.\n\nWhere does Sam jump?", ["In the pool", "On the Moon", "In a book"], "In the pool", "The first sentence says Sam jumps in the pool. An Olympic pool is 50 metres long."),
  early("wx-e8", "english", "spelling", "swimming", "buoyancy", "Which word rhymes with float?", ["boat", "kick", "sun"], "boat", "Float and boat end with oat. Floating comes from the upward push of water."),
  early("wx-c7", "science", "materials", "swimming", "saltwater", "Pool water can pour. What is water?", ["A liquid", "A wooden block", "A sound"], "A liquid", "Water is a liquid. Very salty water is denser, so it pushes up more."),
  early("wx-c8", "science", "physical", "swimming", "buoyancy", "You feel the water hold you up. Which sense is that?", ["Touch", "Taste of a song", "Hearing a colour"], "Touch", "Your skin feels the push. That upward push is buoyancy."),
]
