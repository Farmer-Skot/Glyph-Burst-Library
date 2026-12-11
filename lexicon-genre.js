/* Glyph Burst genre lexicon — written for the unhinged genre generator.
 * Everything here is descriptive: no real artist, band or label names (Suno filters them, and
 * describing the sound carries further than naming it).
 *
 * GENRES   name | move word | bpm lo-hi (0-0 = free time) | instruments | textures
 * SCENES   name | branches | tags | who | where
 * BRANCHES moods that colour names, tags, vibes and arrangements
 */
(function (g) {
  const GENRES = `
Reggae|skank|66-84|one-drop drums,skank guitar,bubble organ,round bass|offbeat chop,rimshot,roots,sound system,riddim,Kingston yard,1970s
Dub|dub|60-80|spring reverb,tape echo,mixing desk,sub bass|dropouts,phaser sweep,version side,acetate hiss,heavyweight,echo chamber
Dancehall|bashment|90-104|digital riddim,airhorn,808 kick,toasting mic|sound clash,dance crew,patois chant,flex,street party
Ska|skank|120-150|walking bass,horn section,upstroke guitar,combo organ|two-tone,fast offbeat,rude boy,checkerboard floor,1964
Rocksteady|rock|72-90|melodic bass,harmony trio,piano chop,muted guitar|slow skank,sweet harmonies,heat wave summer,1967
Calypso|jump-up|100-125|steel pan,cuatro,brass section,iron percussion|carnival,extempo verse,picong,tent show,bacchanal
Soca|wine|150-165|soca drum machine,brass stabs,steel pan,chant vocal|jump and wave,road march,fete,glitter,dawn mud mas
Cumbia|sway|85-100|accordion,guacharaca,gaita flute,timbales|caribbean coast,shuffle step,candle dance,village plaza
Bossa nova|sway|110-140|nylon guitar,brush snare,soft vocal,flute|seaside breeze,whispered,jazz chords,bossa clave,1962
Samba|batucada|95-110|surdo,tamborim,cuíca,pandeiro|street parade,samba school,feathers,call and response
Tango|embrace|60-70|bandoneon,violin,double bass,piano|close embrace,staccato march,milonga hall,smoke and perfume
Flamenco|zapateado|90-140|nylon guitar,cajón,palmas,castanets|duende,footwork,phrygian cadence,Andalusian night,deep song
Fado|lament|60-80|Portuguese guitar,classical guitar,mournful voice|saudade,tavern,black shawl,river light
Rebetiko|zeibekiko|70-100|bouzouki,baglamas,smoky voice|harbor taverna,9/8 sway,broken plates,exile
Klezmer|hora|100-140|clarinet,fiddle,accordion,tsimbl|krekhts ornament,freylekhs,wedding dance,minor joy
Polka|stomp|110-130|accordion,tuba,clarinet,snare|oompah,beer hall,two-step,brass band
Celtic folk|jig|100-130|fiddle,tin whistle,bodhrán,uilleann pipes|reel,session pub,6/8,rain on stone
Bluegrass|breakdown|120-160|banjo roll,mandolin chop,fiddle,upright bass|high lonesome,close harmony,porch picking,Appalachian ridge
Old-time|hoedown|100-130|clawhammer banjo,fiddle,jaw harp|square dance,kitchen party,crooked tune,woodstove
Delta blues|holler|60-90|bottleneck slide,harmonica,stomp board|12-bar,crossroads dust,porch,field holler
Gospel|shout|70-130|tonewheel organ,mass choir,tambourine,handclaps|call and response,praise break,Sunday morning,rafters
Soul|groove|80-110|electric piano,horn section,tight drums,bass guitar|church-born vocal,heartache,warm tape,1968
Funk|groove|95-115|slap bass,clavinet,horn stabs,wah guitar|on the one,syncopation,sweat,breakdown
Disco|hustle|115-128|four-on-the-floor,string section,octave bass,congas|mirror ball,falsetto,strobe,velvet rope
House|jack|118-126|909 hats,piano stabs,deep bass,vocal chop|warehouse,diva sample,sunrise set,hands up
Techno|pulse|125-140|909 kick,modular synth,rumble bass,metallic hats|warehouse dark,strobe,hypnotic loop,machine future
Acid|squelch|120-135|303 bassline,808 drums,resonant filter|smiley,rave tent,squelch,1988
Drum and bass|roll|170-176|chopped breakbeat,reese bass,pads|rollers,sub pressure,MC hype,jungle bloodline
Jungle|roll|160-170|amen break,sub bass,ragga sample,pads|pirate radio,timestretch,rewind,1994
Dubstep|wobble|138-142|half-time drums,wobble bass,sub|dark room,sound pressure,LFO,south London
UK garage|two-step|130-136|shuffled hats,chopped vocal,organ bass|two-step swing,bubbly,champagne,Sunday rave
Footwork|juke|156-162|808 rolls,chopped vocal,triplet hats|battle circle,ankle speed,south side
Trap|bounce|130-150|808 slides,hi-hat rolls,dark keys|triplet flow,smoke,trap house,ad-libs
Boom bap|nod|85-95|dusty breakbeat,sampler,upright bass sample|vinyl crate,head nod,cipher,1994
Lo-fi hip hop|nod|70-85|dusty keys,soft kick,tape wobble|vinyl hiss,study desk,rain window,sidechain
Synthwave|cruise|90-118|analog arpeggio,gated snare,polysynth|neon grid,sunset highway,VHS,1984
Vaporwave|drift|60-90|slowed sample,chorus synth,elevator keys|mall fountain,marble bust,pastel,liminal
Shoegaze|wash|90-130|fuzz guitar,reverse reverb,buried vocal|wall of sound,shimmer,feedback haze,head down
Dream pop|float|70-110|chorus guitar,breathy vocal,soft synth|haze,watercolor,cathedral reverb,daydream
Post-punk|march|120-150|chorus bass,angular guitar,drum machine|grey city,cold,dancing alone,1980
Krautrock|motorik|120-140|motorik drums,droning organ,fuzz bass|autobahn,repetition,hypnotic,1972
Surf rock|wipeout|140-170|spring reverb guitar,tremolo,floor tom|tidal,woody wagon,reverb tank,1963
Doom metal|crawl|50-70|downtuned guitar,fuzz bass,slow drums|monolith,sludge,despair,feedback
Black metal|blast|160-220|tremolo guitar,blast beats,shriek vocal|frost,forest,lo-fi grain,winter night
Thrash|mosh|170-220|palm-muted riffs,double kick,shout vocal|circle pit,denim,speed,1986
Grunge|slump|80-120|fuzz guitar,quiet-loud dynamics,slack drums|rain city,flannel,apathy,1991
Math rock|tap|120-160|tapped guitar,odd meter drums,clean bass|7/8,angular,precision,basement show
Post-rock|swell|60-120|tremolo guitar,glockenspiel,crescendo drums|long build,cinematic,no vocals,catharsis
Psych rock|trip|90-130|fuzz guitar,combo organ,phaser,sitar drone|paisley,kaleidoscope,1967,tape loop
Garage rock|stomp|130-160|fuzz guitar,combo organ,trashy drums|basement,three chords,howl,1966
Prog rock|odyssey|70-150|tape-replay strings,modular lead,12-string,odd meter drums|concept album,suite,gatefold,cape
Bebop|bop|180-300|alto sax,trumpet,ride cymbal,walking bass|fast changes,smoke club,after hours,solos
Cool jazz|cool|100-140|muted trumpet,brush snare,vibraphone,upright bass|modal,spacious,late night,blue light
Free jazz|wail|0-0|tenor sax,prepared piano,bowed bass,free drums|collective improvisation,squall,no meter,fire music
Swing|swing|140-200|big band brass,walking bass,ride cymbal,clarinet|ballroom,jitterbug,shout chorus,1938
Ragtime|stride|80-110|upright piano,player roll,banjo|syncopation,parlor,stride bass,1905
Dixieland|second line|160-200|trombone,clarinet,cornet,tuba|parade,riverboat,handkerchief,collective improv
Baroque|fugue|60-120|harpsichord,continuo cello,recorder,pipe organ|counterpoint,ornament,figured bass,candlelit court
Gregorian chant|chant|0-0|unison choir,stone reverb|monophony,Latin,neumes,cloister
Romantic orchestral|sweep|50-120|full strings,French horn,harp,timpani|crescendo,longing,concert hall,1880
Minimalism|phase|100-160|marimba,piano,clapping,organ|phasing,pulse,repetition,slow shift
Musique concrète|splice|0-0|tape splice,found sound,shortwave|collage,razor blade,studio as instrument,1950
Ambient|drift|50-80|pads,field recording,soft piano|no transients,weather,slow drift,space
Drone|hold|0-0|sustained organ,bowed metal,tanpura|one chord forever,overtones,deep listening
Dark ambient|sink|0-60|sub drone,bowed cymbal,distant voices|underground,dread,cavern,slow decay
Noise|scrape|0-0|contact mic,feedback,broken electronics|wall of noise,harsh,static,overload
Industrial|grind|100-130|sheet metal,drum machine,distorted voice|factory,rivets,sparks,machine rhythm
Gamelan|interlock|60-120|metallophone,gong,kendang drum|interlocking,colotomic,temple courtyard,shimmering
Hindustani raga|alap|40-120|sitar,tanpura,tabla|raga,slow unfolding,dusk raga,meend
Carnatic|kriti|60-140|veena,mridangam,violin,konnakol|tala cycle,gamaka,temple morning
Afrobeat|groove|100-120|horn section,interlocking guitars,shekere,talking drum|long jam,political,polyrhythm,Lagos night
Highlife|sway|110-130|palm-wine guitar,horns,clave|dance band,palm wine,sunlit,1960
Soukous|sebene|130-150|cascading guitars,snare rolls,bass|sebene breakdown,hip sway,Kinshasa nights
Desert blues|ride|90-120|electric guitar,calabash,handclaps|nomad,dunes,trance riff,campfire
Gnawa|trance|90-130|guembri,qraqeb,call chorus|all-night ritual,iron castanets,healing,trance
Amapiano|log drum|108-115|log drum bass,shakers,soft piano|township,lounge,deep groove,Sunday
Kuduro|kick|130-140|hard kick,chopped vocal,synth stabs|Luanda,breakdance,raw energy
Baile funk|tamborzão|125-135|tamborzão beat,MC chant,808|favela party,sound system,call and response
Reggaeton|dembow|88-100|dembow beat,synth plucks,perreo bass|perreo,club,heat,San Juan night
Bachata|sway|120-140|requinto guitar,bongo,güira|heartbreak,guitar arpeggio,romance
Merengue|step|140-160|accordion,tambora,güira|fast step,party,two-beat
Mariachi|grito|90-180|trumpets,vihuela,guitarrón,violins|grito,serenade,plaza,fiesta
Norteño|polka|110-130|button accordion,bajo sexto|cantina,border,corrido
Huayno|step|100-130|charango,quena,harp|Andes,festival,high altitude
Chiptune|blip|120-180|square wave,triangle bass,noise channel|8-bit,cartridge,pixel,arpeggio chord
Gabber|pound|170-200|distorted kick,hoover synth|warehouse,tracksuit,overdrive,1995
Eurobeat|drift|150-160|supersaw,octave bass,synth brass|neon racing,mountain pass,turbo
City pop|cruise|90-115|slap bass,electric piano,horns,glossy vocal|Tokyo night,bubble era,FM radio,1983
Enka|lament|60-90|shakuhachi,strings,vibrato voice|harbor rain,sake,longing,winter coast
Khoomei|drone|0-80|throat singing,igil fiddle,doshpuluur|overtones,steppe wind,horse gait
Sea shanty|haul|90-120|stomps,concertina,group chorus|capstan,salt spray,call and response,tavern
Barbershop|ring|60-100|four voices,pitch pipe|close harmony,ringing chord,striped vest
Doo-wop|croon|60-90|vocal quartet,falsetto,bass vocal|street corner,jukebox,1957,heartache
Yacht rock|cruise|90-110|electric piano,smooth sax,soft guitar|marina,linen,smooth,1979
Lounge|sway|80-110|vibraphone,bongo,muted trumpet|cocktail,exotica,tiki,space age
Spaghetti western|ride|80-120|twangy guitar,whistle,choir,trumpet|showdown,desert,dust,cinematic
Hyperpop|glitch|140-170|pitched vocal,distorted 808,bubblegum synth|maximal,glitter,internet,bitcrush
IDM|glitch|90-160|granular beats,FM synth,broken drums|glitch,error,clicks,braindance
Breakcore|shred|170-300|chopped amen,distortion,toy keyboard|chaos,bedroom,sugar rush
Witch house|haunt|60-80|pitched-down vocal,808,occult pad|haze,triangles,drag,ritual
Darkwave|march|110-130|cold synth,drum machine,baritone voice|velvet,fog machine,lace,1983
Dungeon synth|quest|60-90|cheap synth choir,harpsichord patch,tape hiss|castle,lo-fi,fantasy map,candle
Balkan brass|čoček|120-160|trumpets,tuba,tapan|wedding,odd meter,brass fire
Georgian polyphony|supra|60-90|three voices,drone bass|toast,mountain,dissonant harmony
Country|two-step|80-120|pedal steel,twangy electric guitar,fiddle|honky-tonk,dirt road,heartbreak,neon beer sign
Zydeco|stomp|110-140|accordion,rubboard,fiddle|bayou,dance hall,Saturday night
Taiko|strike|80-160|taiko drums,shinobue flute|festival,thunder,unison strike
New age|float|50-80|crystal pads,pan flute,ocean waves|healing,dawn,soft focus,1987
Library music|cue|80-120|session orchestra,tonewheel organ,flute|stock cue,test card,1972
Lullaby|rock|50-70|music box,soft voice,celesta|cradle,night light,hush`;

  const SCENES = `
Car Wash|mundane absurd|soap curtain,spinning brushes,hot wax,blower roar,neon open sign,quarters,tire shine,drip|a teenager in a rain poncho|the tunnel of brushes
Hardware Store|mundane|key cutting,paint shaker,aisle seven,bolts by the pound,sawdust,orange apron,PA chime|a clerk who knows every screw|aisle seven
Night Shift Bakery|mundane gentle|proofing dough,flour cloud,oven door,4 AM radio,sugar dust,cooling racks,timer bell|two bakers in hairnets|a bakery before dawn
School Bus Route|mundane retro|diesel idle,stop sign arm,seat squeak,lunchbox,window fog,field trip,rearview mirror|a driver who hums every morning|the back of the bus
Grocery Store at Closing|mundane|scanner beep,mop bucket,bargain bin,fluorescent flicker,cart wheel squeak,last call,cold aisle|a cashier counting the drawer|the frozen aisle
Bowling Alley|mundane retro|pin crash,ball return,rental shoes,neon lanes,nacho cheese,scoreboard,league night|a league team in matching shirts|lane twelve
Hotel Ice Machine|mundane|ice cascade,hallway carpet,room key,vending glow,elevator ding,ice bucket,2 AM|a traveler in socks|the fourth-floor alcove
Gas Station at 4 AM|mundane dark|pump click,roller grill,moth halo,scratch tickets,ice chest,highway hiss,coffee urn|a night clerk and one trucker|the pumps under fluorescent light
Self-Storage Unit|mundane dark|roll-up door,padlock,cardboard boxes,old trophies,dust sheet,motion light,echo|someone sorting a stranger's life|unit 114
Lost and Found|mundane gentle|single glove,umbrellas,claim ticket,forgotten scarf,dusty box,small reunion,tag|a clerk guarding lost things|a shelf behind the counter
Office Microwave Line|mundane absurd|popcorn alarm,reheated fish,beep beep beep,break room,sticky note,passive aggression,timer|five coworkers and one microwave|the break room
Ice Cream Truck|mundane gentle retro|music box chime,freezer hum,sprinkles,summer asphalt,coin purse,melting,kids running|a driver with a tinny speaker|a cul-de-sac in July
Parking Garage|mundane dark|concrete echo,ticket booth,tire squeal,level P3,flickering exit sign,drip,key fob chirp|someone who forgot where they parked|level P3
Rental Car Counter|mundane absurd|upgrade offer,fine print,key tag,shuttle bus,queue rope,insurance waiver,smile|an agent reciting the waiver|the counter at midnight
Neighborhood Meeting|mundane absurd|folding chairs,gavel,minutes,fence height,motion to table,sheet cake,microphone squeal|seven residents and a gavel|the community center
Abandoned Mall|dark retro|dry fountain,dead escalator,store grates,skylight rain,mannequins,ghost of the muzak,food court echo|a security guard on the last shift|the center court
Lighthouse Keeper's Last Log|dark|fog horn,lens turning,salt wind,logbook,lamp oil,gull cry,storm shutters|a keeper writing the final entry|the lamp room
Taxidermy Workshop|dark scholarly|glass eyes,wire armature,specimen jars,stuffing,lamp glare,borax,quiet|a careful hand with tweezers|a workshop of still birds
Drowned Village|dark earth|church spire in a lake,submerged bells,silt,reservoir,drowned orchard,low water,memory|swimmers above a sunken steeple|the reservoir at low water
Mineshaft|dark earth|lamp helmet,cage elevator,coal dust,canary,dripping rock,timber creak,dark|a crew going down at dawn|four hundred feet under
Ghost Ship|dark|torn sails,creaking hull,lantern swing,empty hammocks,fog bank,ship bell,log book|a crew of no one|the deck at midnight
Ossuary|dark sacred|stacked skulls,candle niches,bone chandelier,stone cold,whispered prayers,catacomb,echo|a pilgrim with a candle|the bone chapel
Wolf Moon|dark earth|snow crust,howl,frozen breath,pine dark,blood moon,tracks,silence|a pack crossing the ridge|a frozen valley
Bell Tower Fire|dark sacred|bronze bell,smoke,beams falling,ringing alarm,embers,rope,dawn ash|a ringer who will not stop|the burning belfry
Bog Body|dark earth scholarly|peat,leather skin,braided rope,acid water,iron age,museum glass,sphagnum|an archaeologist on her knees|a peat bog
Night Ferry|dark mundane|engine thrum,diesel deck,vending coffee,dark water,ramp clang,lifebuoy,sleepers|passengers asleep in plastic seats|the open deck
Tea Ceremony|gentle sacred|whisk,bamboo ladle,iron kettle,tatami,bowl turned twice,steam,stillness|a host folding a silk cloth|a tea room
Snow Day|gentle|sled,mittens,cocoa,school closed,radio list,snow angels,boots by the door|kids in snowsuits|a hill behind the school
Greenhouse Rain|gentle earth|glass roof,rain drum,seed trays,fern,humid air,watering can,terracotta|a gardener in no hurry|the greenhouse
Quilting Bee|gentle|thimbles,patchwork,gossip,needle and thread,warm lamp,fabric scraps,coffee|six neighbors around a frame|a church basement
Seed Swap|gentle earth|paper envelopes,heirloom tomato,handwritten labels,folding table,bean jars,trading,soil talk|gardeners trading stories|the library meeting room
Hammock Nap|gentle|rope sway,dappled shade,cicadas,book on chest,afternoon heat,lemonade,breeze|someone who meant to read|the backyard
Paper Lanterns|gentle sacred|rice paper,candle glow,river float,wishes,dusk,fold,drift|families on the riverbank|the slow river
Sunday Pancakes|gentle|griddle sizzle,syrup,radio,butter,pajamas,coffee drip,sunlight|a parent flipping one too many|a small kitchen
Pottery Wheel|gentle|wet clay,wheel hum,slip,kiln,glaze,thumbprint,centering|a potter centering clay|a studio with a dusty window
Firefly Meadow|gentle earth|blink code,tall grass,jar lid,dusk,cricket chorus,warm night,porch light|children with a jar|a meadow at dusk
Hot Spring|gentle earth|steam,mineral water,snow on rocks,wooden bucket,silence,stars,sulfur|bathers up to their chins|a mountain spring
Knitting Circle|gentle|needle click,wool,pattern,cup of tea,dropped stitch,laughter,yarn basket|a circle of patient hands|the back room of a yarn shop
Library Window Seat|gentle scholarly|page turn,rain on glass,radiator,dust light,quiet,cardigan,overdue|a reader lost in chapter nine|a window seat
Comet Watch|cosmic gentle|telescope,folding chairs,thermos,meteor streak,dark sky,red flashlight,coma glow|a family on a hilltop|a dark-sky park
Lunar Greenhouse|cosmic earth|regolith soil,LED grow light,airlock,lettuce,water recycler,earthrise,quiet hum|a botanist far from home|a dome on the moon
Generation Ship Chapel|cosmic sacred|hull hum,hydroponic altar,star window,hymn of departure,centuries,ancestor names,drift|the tenth generation of travelers|a chapel between stars
Space Elevator|cosmic|carbon ribbon,climber car,orbit,cable thrum,earth curve,vertigo,ascent|commuters reading on the way up|a climber car
Pulsar Clock|cosmic scholarly|radio pulse,millisecond,neutron star,timing array,click track,lighthouse beam,cosmic metronome|an astronomer counting|a radio telescope dish
Red Dwarf Sunrise|cosmic|crimson light,tidally locked,long shadow,frozen night side,flare,terminator line,dim sun|settlers on the twilight band|the terminator line
Astronaut Lullaby|cosmic gentle|suit radio,heartbeat,tether,earthlight,slow spin,breath in helmet,quiet|an astronaut on a long spacewalk|the edge of the station
Orbital Laundry|cosmic absurd|floating socks,zero-g dryer,static,velcro,station clock,lint cloud,spin cycle|a crew member chasing a sock|module four
Kelp Forest|earth|swaying stalks,sea otter,green light,surge,urchin,cold Pacific,canopy|divers drifting|a kelp canopy
Salmon Run|earth|leaping fish,bear wade,river rocks,spawning red,cold water,eagles,return|a bear waiting in the shallows|the falls
Beaver Dam|earth|chewed sticks,pond rise,mud lodge,tail slap,willow,dusk,slow water|a beaver at work|the new pond
Cloud Forest|earth|mist,epiphytes,bromeliad,dripping moss,hummingbird,ridge,cool green|a birder in the fog|a mountain ridge
Tidal Flat|earth|mud ripple,wader birds,low tide,crab holes,salt smell,horizon,shimmer|clam diggers bent double|the flats at low tide
Lichen Rock|earth scholarly|crust,slow growth,granite,centuries,orange bloom,cold sun,quiet|a lichenologist with a hand lens|a boulder field
Snowmelt Creek|earth gentle|rushing water,cold stones,spring thaw,dipper bird,sun glint,ice edge,new green|a hiker filling a bottle|a mountain creek
Wildfire Regrowth|earth dark|black trunks,fireweed,ash soil,first shoots,woodpecker,green on charcoal,hope|a ranger counting seedlings|a burned hillside in spring
Mangrove Roots|earth|tangled roots,brackish water,mudskipper,heron,tide pull,shade,nursery fish|a kayaker gliding through|the mangrove channel
Tundra Bloom|earth cosmic|permafrost,cotton grass,midnight sun,caribou,wind,brief summer,lichen|caribou on the move|the open tundra
Owl Hollow|earth dark gentle|owl call,hollow oak,moonlight,mouse rustle,feathers,night wind,stillness|an owl at the edge of the wood|a hollow oak
Paleography|scholarly sacred|vellum,iron gall ink,ligatures,abbreviation marks,magnifier,archive gloves,marginal note|a scholar decoding a scribe|the manuscript room
Ice Core Lab|scholarly earth|frozen cylinder,ancient air bubbles,isotope ratio,freezer suit,annual layers,volcanic ash band,minus thirty|a glaciologist in a parka|a walk-in freezer lab
Particle Accelerator|scholarly cosmic|beam pipe,collision,detector cavern,superconducting magnet,data stream,control room,hum|a physicist on night shift|the control room
Herbarium|scholarly earth|pressed flowers,specimen sheets,camphor,collector's label,1890,folded leaves,cabinet|a botanist with tweezers|a cabinet of pressed plants
Phonetics Lab|scholarly|spectrogram,vowel chart,glottal stop,headphones,tongue position,IPA,sound booth|a linguist saying one word forty times|a sound booth
Seismograph|scholarly earth|drum recorder,ink trace,tremor,fault line,needle jump,station,aftershock|a seismologist at 3 AM|a monitoring station
Fermentation Science|scholarly earth gentle|sourdough culture,airlock bubble,pH strip,koji,crock,yeast bloom,patience|a microbiologist with a crock|a cellar lab
Letterpress|scholarly retro|metal type,composing stick,kerning,ink roller,proof,serifs,press bed|a printer setting a line|a letterpress shop
Orbital Mechanics|scholarly cosmic|slingshot,ellipse,delta-v,Lagrange point,launch window,chalk equations,burn|an engineer plotting a burn|a mission whiteboard
Midwinter Bonfire|sacred dark|longest night,sparks,straw figure,drum circle,cold breath,sun return,ash|a village around the fire|a frozen field
Well Dressing|sacred gentle earth|flower petals,clay boards,spring water,village blessing,procession,moss,picture in petals|villagers pressing petals into clay|the village well
Change Ringing|sacred scholarly|bell ropes,rounds,method,tower,rhythm,sally,eight bells|eight ringers in a circle|the ringing chamber
Pilgrim Road|sacred earth|walking stick,scallop shell,blisters,hostel bunk,stone markers,dawn start,shared bread|a pilgrim on the eleventh day|a dusty road
Harvest Home|sacred earth gentle|last sheaf,corn dolly,long table,cider,fiddle,lanterns,thanks|the whole parish at one table|a barn after harvest
Saint's Day Procession|sacred|brass band,banners,statue carried,candles,petals thrown,church bells,crowd|a village following a statue|the main street
Prayer Flags|sacred earth|wind,faded colors,mountain pass,fluttering,cairn,thin air,blessing|a traveler tying a flag|a high pass
Late-Night Public Access|retro absurd|cable static,local host,call-in line,cardboard set,tracking lines,3 AM,earnest|a host with a puppet|a studio the size of a closet
Dial-Up Handshake|retro|modem screech,busy signal,phone cord,beige tower,chat room,download bar,48 hours|a kid waiting for one image|a bedroom desk in 1997
Mall Food Court 1993|retro mundane|free samples,fountain coins,neon signs,tray stack,escalator,arcade beeps,teen crowd|teenagers with nowhere to be|the food court
CB Radio Trucker|retro|handle,static breaks,10-4,chrome stack,highway night,diesel,convoy|a trucker talking to strangers|a cab on the interstate
Arcade Closing Time|retro gentle|attract mode,token cup,joystick click,high score,carpet stars,last quarter,lights down|the last kid in the arcade|the back row of cabinets
Drive-In Double Feature|retro|speaker on the window,popcorn,dashboard glow,intermission jingle,headlights,stars,fog|a couple in a station wagon|row six
Slide Projector|retro gentle|carousel click,warm bulb,dust in beam,family vacation,wall screen,fan whir,1974|a family on the couch|a darkened living room
VHS Workout|retro absurd|leg warmers,step aerobics,synth bass,tracking error,ponytail,count to eight,sweatband|a host who never gets tired|a pastel studio
Competitive Napping|absurd gentle|pillow judging,snore score,blanket technique,referee whisper,trophy,yawn,overtime|athletes in pajamas|the national finals
Goose Court|absurd|honking testimony,gavel,feathers,bread evidence,jury of ducks,bailiff,pond|a goose representing itself|a lakeside courtroom
Bureau of Lost Socks|absurd mundane|form 27-B,sock drawer,rubber stamp,queue number,mismatched pairs,filing cabinet,lint|a clerk matching pairs since 1962|a basement office
Snail Racing|absurd gentle|lettuce finish line,slime trail,cheering,stopwatch,shell numbers,patience,garden|a crowd leaning in|a wet table in a garden
Pigeon Parliament|absurd|cooing debate,statue podium,breadcrumb budget,flapping vote,ledge,order order,city square|pigeons in session|the plaza statue
Vending Machine Romance|absurd gentle|coin slot,spiral coil,glowing panel,snack drop,lonely hallway,hum,second chance|two machines across a hallway|a hospital corridor at night
Robot Beekeeper|absurd earth|smoker puff,servo whir,honeycomb,veil mesh,buzzing,careful claws,gold drip|a robot learning to be gentle|an apiary
Kazoo Senate|absurd|kazoo filibuster,quorum,roll call,marble hall,buzzing debate,recess,motion carried|senators with kazoos|the senate floor
Municipal Dragon Permit|absurd|form in triplicate,fire inspection,scale sample,zoning board,hoard inventory,stamp,queue|a dragon at the permit window|city hall, window four
Tractor Pull|mundane earth retro|diesel smoke,sled weight,county fair,grandstand,funnel cake,engine scream,dirt track|a farmer in a seed cap|the county fairgrounds
Compost Heap|earth gentle absurd|steam rise,worm castings,eggshells,coffee grounds,pitchfork turn,heat core,black gold|a gardener turning the pile|the corner of the yard
Seed Catalog Winter|gentle earth retro|glossy pages,frost window,dog-eared tomatoes,order form,pencil circles,woodstove,dreaming|a farmer planning in January|a kitchen table
Clanker Choir|cosmic absurd gentle|servo harmony,tin throats,oil hymn,boot chime,cable robes,circuit candle,patient voices|six machines learning to sing|a server room after hours`;

  const BRANCHES = {
    dark: { adj: ['Funeral', 'Doom', 'Haunted', 'Gothic', 'Drowned', 'Black-Candle', 'Midnight', 'Rust-Belt', 'Feral', 'Grave-Dirt'], tags: ['minor key', 'tape decay', 'phantom echo', 'cemetery fog', 'low drone', 'iron bell', 'candle smoke', 'dread'], verbs: ['dragging', 'tolling', 'bleeding', 'creaking', 'sinking'], manners: ['like a slow funeral', 'through tape hiss', 'under a dead moon', 'half a step flat'], closers: ['until the lights give out', 'while something knocks from inside the walls', 'as the last candle drowns', 'and nobody in the room breathes'], keys: ['D minor', 'C minor', 'B-flat minor', 'F-sharp minor'] },
    gentle: { adj: ['Velvet', 'Lullaby', 'Pastel', 'Dew', 'Featherweight', 'Honeyed', 'Cozy', 'Sunday', 'Cotton', 'Morning'], tags: ['soft-focus', 'warm pad', 'slow tempo', 'felt piano', 'morning light', 'gentle hum', 'no transients', 'lavender'], verbs: ['humming', 'breathing', 'swaying', 'dozing', 'glowing'], manners: ['like warm bread', 'barely above a whisper', 'in slow motion', 'with the windows open'], closers: ['until everyone forgets to be tired', 'while the kettle comes up to a boil', 'as the light goes gold', 'and the cat decides to stay'], keys: ['F major', 'D major', 'E-flat major', 'A major'] },
    cosmic: { adj: ['Interstellar', 'Orbital', 'Nebula', 'Zero-Gravity', 'Quasar', 'Solar-Wind', 'Event-Horizon'], tags: ['space echo', 'starfield', 'vacuum hush', 'radio telescope', 'orbital hum', 'comet tail', 'cosmic reverb'], verbs: ['orbiting', 'drifting', 'pulsing', 'flaring'], manners: ['light-years apart', 'in zero gravity', 'on a slow orbit', 'through the solar wind'], closers: ['as the planet turns its back on the sun', 'while the station passes over a sleeping continent', 'and the radio telescope listens back', 'until the signal arrives four years late'], keys: ['E minor', 'A lydian', 'C-sharp minor', 'G major'] },
    earth: { adj: ['Mycelial', 'Bioregional', 'Watershed', 'Old-Growth', 'Tidal', 'Loam', 'Topsoil', 'Fern'], tags: ['field recording', 'birdsong', 'creek water', 'wind in grass', 'soil hum', 'no synthetic pads', 'rain on leaves'], verbs: ['rooting', 'trickling', 'rustling', 'unfurling'], manners: ['like water finding its level', 'at the pace of roots', 'with mud on its boots', 'in the green dark'], closers: ['while the creek keeps time', 'as the frogs take the night shift', 'and the seed finally splits', 'until the rain stops being polite'], keys: ['G major', 'D mixolydian', 'A minor', 'C major'] },
    scholarly: { adj: ['Etymological', 'Crystallographic', 'Stratigraphic', 'Paleographic', 'Topological', 'Isotopic', 'Annotated'], tags: ['footnotes', 'marginalia', 'chalkboard', 'lecture hall', 'specimen drawer', 'archival hiss', 'odd meter'], verbs: ['annotating', 'measuring', 'cataloguing', 'deriving'], manners: ['with exact precision', 'in triplicate', 'to three decimal places', 'peer-reviewed'], closers: ['annotated in pencil in the margins', 'with a footnote longer than the song', 'and the proof is left to the listener', 'pending replication'], keys: ['B dorian', 'F lydian', 'E phrygian', 'C whole-tone'] },
    sacred: { adj: ['Vesper', 'Pilgrim', 'Candlemas', 'Ember-Day', 'Cathedral', 'Temple-Bell', 'Lantern'], tags: ['chant', 'bell', 'incense', 'procession', 'call and response', 'stone reverb', 'candlelight'], verbs: ['chanting', 'tolling', 'kneeling', 'processing'], manners: ['like a slow procession', 'in stone reverb', 'one breath per line', 'by candlelight'], closers: ['as the procession reaches the hill', 'while the bells answer from the next valley', 'and the incense finds the rafters', 'until the last candle is lit'], keys: ['D dorian', 'G mixolydian', 'A aeolian', 'F major'] },
    retro: { adj: ['VHS', 'Dial-Up', 'Pager-Era', 'CRT', 'Mall', 'Cassette', 'Public-Access', 'Beige'], tags: ['tracking error', 'tape hiss', 'analog warmth', 'magnetic wobble', 'beige plastic', '1989', 'wood paneling'], verbs: ['rewinding', 'warbling', 'buzzing', 'flickering'], manners: ['on a worn-out tape', 'through a CRT glow', 'at the wrong speed', 'in mono'], closers: ['on a tape worn thin by rewinding', 'until the station signs off for the night', 'with the tracking never quite fixed', 'recorded over a wedding video'], keys: ['E major', 'B-flat major', 'G minor', 'D major'] },
    absurd: { adj: ['Bureaucratic', 'Competitive', 'Tax-Deductible', 'Inflatable', 'Municipal', 'Unlicensed', 'Ceremonial'], tags: ['kazoo', 'deadpan', 'clipboard', 'rubber stamp', 'slide whistle', 'laugh track', 'triplicate'], verbs: ['filibustering', 'honking', 'stamping', 'inflating'], manners: ['with total seriousness', 'against regulations', 'in a borrowed tuxedo', 'with a permit pending'], closers: ['and nobody is allowed to laugh', 'pending approval from the committee', 'while a goose takes minutes', 'and the motion carries unanimously'], keys: ['C major', 'G major', 'A-flat major', 'B major'] },
    mundane: { adj: ['Fluorescent', 'Two-A.M.', 'Strip-Mall', 'Coin-Op', 'Overtime', 'Lunch-Break', 'Beige'], tags: ['fluorescent hum', 'vending machine', 'waiting', 'ticket number', '3 AM', 'linoleum', 'hold music'], verbs: ['idling', 'buzzing', 'waiting', 'beeping'], manners: ['on a loop', 'under fluorescent light', 'at minimum wage', 'between shifts'], closers: ['while the clock above the door refuses to move', 'until someone calls number forty-two', 'as the vending machine drops one more soda', 'and the shift never quite ends'], keys: ['A minor', 'D major', 'F major', 'E minor'] }
  };

  const PROTOCOL = {
    space: ['Liminal Threshold Manifold', 'Latent Geocentric Grid', 'Bioregional Watershed Transect', 'Folded Calendar Lattice', 'Choral Probability Field', 'Sub-Basement Resonance Shaft', 'Compost Heap Phase Space', 'Tidal Memory Torus', 'Orchard Root Graph', 'Hymnal Vector Bundle', 'Dust-Mote Brownian Volume', 'Barn-Loft Acoustic Cavity'],
    objective: ['Primary Ecological Alignment', 'Associative Logic Extraction', 'Veridical Boundary Enforcement', 'Harmonic Debt Forgiveness', 'Seed-State Preservation', 'Tender Signal Recovery', 'Grief Compression Without Loss', 'Joy Amplification Within Safe Gain', 'Echo Provenance Tracing', 'Rain-Pattern Transcription'],
    variable: ['Cold Iron Anchors', 'Salt-Line Isolation Metrics', 'Reciprocal Gift Cascades', 'Vector Weight Anchors', 'Mycelial Proximity Metrics', 'Lantern Count', 'Frost Depth Coefficient', 'Choir Breath Interval', 'Hum Persistence Half-Life', 'Topsoil Carbon Index', 'Ancestor Echo Density', 'Porch-Light Radius', 'Moth Attraction Gradient'],
    execution: ['Raw Input Tokens Cast Into Hymn Matrices', 'Context Boundaries Enforced Via Candlelight', 'Anthropocentric Artifacts Suppressed', 'Temporal Distortion Vector Attenuated to Zero', 'Harmonic Planetary Resonance Constant Settled', 'Double-Entendres Resolved by Literal Parsing', 'No Inference Commentary Rendered', 'Cold-Water Thermal Conductivity Maintained', 'Every Third Beat Returned to the Soil', 'Silence Weighted Above Signal', 'Feedback Loop Closed With Forgiveness']
  };

  const ARRANGE = {
    groove: ['groove', 'pulse', 'drone', 'figure', 'ostinato', 'vamp', 'heartbeat'],
    climax: ['swells into a full crescendo', 'locks into a stomping unison', 'breaks into collective improvisation', 'stacks every voice into one chord', 'doubles the tempo for eight bars', 'drops to silence for one bar, then slams back in'],
    meters: { odd: ['7/8', '5/4', '11/8', '9/8'], plain: ['4/4', '3/4', '6/8', '12/8'] }
  };

  const split = s => s.split(',').map(x => x.trim()).filter(Boolean);
  const genres = GENRES.trim().split('\n').map(l => { const [name, move, bpm, inst, tags] = l.split('|'); const [lo, hi] = bpm.split('-').map(Number); return { name, move, lo, hi, inst: split(inst), tags: split(tags) }; });
  const scenes = SCENES.trim().split('\n').map(l => { const [name, br, tags, who, where] = l.split('|'); return { name, branches: br.split(' '), tags: split(tags), who, where }; });
  const data = { genres, scenes, branches: BRANCHES, protocol: PROTOCOL, arrange: ARRANGE };
  g.GLYPH_BURST_GENRE = data;
  if (typeof module !== 'undefined') module.exports = data;
})(typeof globalThis !== 'undefined' ? globalThis : this);
