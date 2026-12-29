import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Image, Alert, StatusBar
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";

const C = {
  bg:"#090B10", panel:"#141923", panel2:"#1B2230", line:"#293244",
  text:"#F4F6FA", muted:"#98A3B5", accent:"#B7F36B", accentText:"#11170A",
  blue:"#8BB8FF", orange:"#FFC078"
};
const workouts = [
  {day:"A · Full body", items:["Goblet squat · 2 sets","Incline push-up or chest press · 2 sets","Seated row · 2 sets","Glute bridge · 2 sets","Easy plank · 2 rounds"]},
  {day:"B · Full body", items:["Bodyweight squat · 2 sets","Dumbbell shoulder press · 2 sets","Lat pulldown · 2 sets","Hip hinge practice · 2 sets","Dead bug · 2 rounds"]},
  {day:"C · Full body", items:["Step-ups · 2 sets","Dumbbell bench press · 2 sets","Cable row · 2 sets","Calf raises · 2 sets","Bird dog · 2 rounds"]}
];
const meals = [
  ["Breakfast","Oats with milk or yoghurt, banana, and nuts"],
  ["Lunch","Rice or roti, dal/beans, vegetables, and yoghurt"],
  ["Snack","Fruit with nuts, or a paneer/cheese sandwich"],
  ["Dinner","Roti or rice with paneer, beans, eggs (if eaten), or dal"],
  ["Anytime","Drink water regularly and eat enough to feel comfortably satisfied"]
];

function Card({children, style}) { return <View style={[s.card,style]}>{children}</View>; }
function Heading({children}) { return <Text style={s.heading}>{children}</Text>; }
function Small({children}) { return <Text style={s.small}>{children}</Text>; }
function Button({title,onPress,secondary=false}) {
  return <TouchableOpacity onPress={onPress} style={[s.button,secondary && s.buttonSecondary]}><Text style={[s.buttonText,secondary && {color:C.text}]}>{title}</Text></TouchableOpacity>;
}
function App() {
  const [tab,setTab]=useState("Home");
  const [photo,setPhoto]=useState(null);
  const [scanDate,setScanDate]=useState("");
  const [scanCount,setScanCount]=useState(0);
  const [focus,setFocus]=useState("Skin comfort");
  const [checked,setChecked]=useState({});
  const [notes,setNotes]=useState("");
  const [water,setWater]=useState(0);
  const [sleep,setSleep]=useState("");
  const [completed,setCompleted]=useState({});
  const [name,setName]=useState("Your journey");
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{ (async()=>{
    try {
      const raw=await AsyncStorage.getItem("glow-grow-state");
      if(raw){const d=JSON.parse(raw);setChecked(d.checked||{});setWater(d.water||0);setSleep(d.sleep||"");setCompleted(d.completed||{});setNotes(d.notes||"");setName(d.name||"Your journey");setScanDate(d.scanDate||"");setScanCount(d.scanCount||0);setFocus(d.focus||"Skin comfort");}
    } catch(e) {}
    setLoaded(true);
  })(); },[]);
  useEffect(()=>{ if(loaded) AsyncStorage.setItem("glow-grow-state",JSON.stringify({checked,water,sleep,completed,notes,name,scanDate,scanCount,focus})).catch(()=>{}); },[checked,water,sleep,completed,notes,name,scanDate,scanCount,focus,loaded]);

  const choosePhoto=async()=>{
    const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
    if(!permission.granted){Alert.alert("Permission needed","Allow photo library access to choose a photo.");return;}
    const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:["images"],allowsEditing:true,quality:0.8});
    if(!result.canceled) setPhoto(result.assets[0].uri);
  };
  const scanFace=async()=>{
    const permission=await ImagePicker.requestCameraPermissionsAsync();
    if(!permission.granted){Alert.alert("Camera permission needed","Allow camera access to take a face-care check-in photo.");return;}
    const result=await ImagePicker.launchCameraAsync({mediaTypes:["images"],allowsEditing:true,quality:0.8});
    if(!result.canceled){
      setPhoto(result.assets[0].uri);
      const today=new Date().toISOString().slice(0,10);
      setScanDate(today);setScanCount(n=>n+1);
      Alert.alert("Daily check-in saved","Your photo is shown only in this app on this device. This version does not run automated facial recognition or AI analysis.");
    }
  };
  const toggle=(key)=>setChecked(p=>({...p,[key]:!p[key]}));
  const count=Object.values(checked).filter(Boolean).length;
  const dayCount=Object.values(completed).filter(Boolean).length;

  const tabs=["Home","Face","Fitness","Food","Progress"];
  return <SafeAreaView style={s.safe}>
    <StatusBar barStyle="light-content" backgroundColor={C.bg}/>
    <View style={s.top}>
      <View><Text style={s.brand}>GLOW <Text style={{color:C.accent}}>&</Text> GROW</Text><Small>YOUR WELLNESS COMPANION</Small></View>
      <View style={s.avatar}><Text style={{color:C.accent,fontWeight:"900"}}>G</Text></View>
    </View>
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      {tab==="Home" && <>
        <Text style={s.eyebrow}>WELCOME BACK</Text><Text style={s.hero}>{name}</Text>
        <Text style={s.sub}>Small, consistent habits. Healthy progress.</Text>
        <Card style={s.heroCard}>
          <Text style={s.eyebrow}>TODAY'S CHECK-IN</Text>
          <Text style={s.big}>{count}<Text style={s.muted}> / 5</Text></Text>
          <Text style={s.sub}>Daily habits completed</Text>
          <View style={s.track}><View style={[s.fill,{width:`${count*20}%`}]} /></View>
          {["Move your body","Eat regular meals","Drink water","Take care of your skin","Get enough rest"].map((x,i)=><TouchableOpacity key={x} onPress={()=>toggle("habit"+i)} style={s.checkRow}>
            <View style={[s.check,checked["habit"+i]&&s.checkOn]}>{checked["habit"+i]&&<Text style={{color:C.bg,fontWeight:"900"}}>✓</Text>}</View>
            <Text style={s.rowText}>{x}</Text>
          </TouchableOpacity>)}
        </Card>
        <View style={s.two}>
          <TouchableOpacity style={[s.tile,{flex:1}]} onPress={()=>setTab("Face")}><Text style={s.tileIcon}>✦</Text><Text style={s.tileTitle}>Face & Grooming</Text><Small>Style and care</Small></TouchableOpacity>
          <TouchableOpacity style={[s.tile,{flex:1}]} onPress={()=>setTab("Fitness")}><Text style={s.tileIcon}>↗</Text><Text style={s.tileTitle}>Fitness</Text><Small>Build strength</Small></TouchableOpacity>
        </View>
        <Card><Heading>Keep it balanced</Heading><Small>There is no perfect face or perfect body. Focus on habits that support your health, confidence, and personal style.</Small></Card>
      </>}

      {tab==="Face" && <>
        <Text style={s.eyebrow}>PERSONAL CARE</Text><Text style={s.hero}>Face & grooming</Text>
        <Text style={s.sub}>Practical guidance without judging your appearance.</Text>
        <Card style={s.heroCard}>
          <Text style={s.eyebrow}>DAILY FACE CHECK-IN</Text>
          <Heading>Scan your face</Heading>
          <Small>Take a fresh photo in even, natural light to keep a personal grooming reference. This starter version stores the photo locally; it does not automatically score attractiveness, diagnose skin, or measure facial structure.</Small>
          {photo ? <Image source={{uri:photo}} style={s.photo}/> : <View style={s.photoEmpty}><Text style={{fontSize:30,color:C.accent}}>◎</Text><Small>Ready for today's check-in</Small></View>}
          <Button title="Open camera & scan" onPress={scanFace}/>
          <Button title="Choose existing photo" secondary onPress={choosePhoto}/>
          <Small>{scanDate ? `Last check-in: ${scanDate} · ${scanCount} photos saved this session` : "No daily check-in yet"}</Small>
          {photo && <Button title="Remove displayed photo" secondary onPress={()=>setPhoto(null)}/>}
        </Card>
        <Card><Heading>Today's grooming review</Heading><Small>Pick one area you want practical tips for. This is a self-check, not a judgement of your appearance.</Small>
          {["Skin comfort","Hair styling","Facial hair grooming","General routine"].map(v=><TouchableOpacity key={v} style={s.option} onPress={()=>setFocus(v)}><View style={[s.radio,focus===v&&s.radioOn]}/><Text style={s.rowText}>{v}</Text></TouchableOpacity>)}
          <View style={s.tipBox}><Text style={s.tipTitle}>YOUR SUGGESTION</Text><Text style={s.body}>{focus==="Skin comfort"?"Use a gentle cleanser, moisturiser, and broad-spectrum SPF 30+ in the daytime. Avoid scrubbing or trying several new products at once.":focus==="Hair styling"?"Keep hair clean and dry it gently. Try a barber consultation and choose a style you enjoy and can maintain.":focus==="Facial hair grooming"?"If you choose to trim, use clean tools and avoid sharing razors. There is no need to force facial-hair growth.":"Keep a simple routine: gentle cleansing, moisturiser, sunscreen, regular sleep, and grooming that feels comfortable."}</Text></View>
        </Card>
        <Card><Heading>Face shape: self-observation</Heading><Small>Look at your face in a well-lit mirror. Notice whether the jawline, cheekbones, and forehead appear similarly wide or whether one area is more prominent. Face-shape labels are only rough styling guides, not scientific measurements.</Small>
          {["Oval","Round","Square","Heart","Diamond","Not sure"].map(v=><TouchableOpacity key={v} style={s.option} onPress={()=>setNotes(v)}><View style={[s.radio,notes===v&&s.radioOn]}/><Text style={s.rowText}>{v}</Text></TouchableOpacity>)}
          <Small>{notes && ["Oval","Round","Square","Heart","Diamond","Not sure"].includes(notes) ? `Selected: ${notes}. Try a few hairstyles and choose what you personally like.` : "Choose an option if it helps you explore styles."}</Small>
        </Card>
        <Card><Heading>Simple grooming routine</Heading>
          {["Morning: gentle cleanser or rinse, then moisturiser and broad-spectrum SPF 30+ sunscreen.","After sweating: rinse or gently cleanse; avoid harsh scrubbing.","Hair: keep it clean and ask a barber for a cut that suits your preferred style.","Facial hair: trim evenly if you want; clean tools and avoid sharing razors.","Avoid DIY skin treatments, harsh acids, and facial exercises that promise bone changes."].map((v,i)=><Text key={i} style={s.bullet}>• {v}</Text>)}
        </Card>
      </>}

      {tab==="Fitness" && <>
        <Text style={s.eyebrow}>TRAINING</Text><Text style={s.hero}>Build your strength</Text>
        <Text style={s.sub}>A balanced starter routine with recovery built in.</Text>
        <Card><Heading>Weekly structure</Heading><Text style={s.body}>Try 2–3 non-consecutive full-body sessions each week. Keep the effort comfortable while learning technique. On other days, enjoy walking, cycling, sports, or mobility work.</Text></Card>
        {workouts.map((w,i)=><Card key={w.day}>
          <View style={s.cardHead}><Heading>{w.day}</Heading><Small>{i===0?"Session 1":i===1?"Session 2":"Session 3"}</Small></View>
          {w.items.map((x,j)=>{const k=`${i}-${j}`;return <TouchableOpacity key={k} style={s.checkRow} onPress={()=>setCompleted(p=>({...p,[k]:!p[k]}))}><View style={[s.check,completed[k]&&s.checkOn]}>{completed[k]&&<Text style={{color:C.bg,fontWeight:"900"}}>✓</Text>}</View><Text style={[s.rowText,completed[k]&&{color:C.muted}]}>{x}</Text></TouchableOpacity>})}
        </Card>)}
        <Card><Heading>Training safety</Heading><Small>Start light, move with control, and stop if you feel pain, dizziness, or unwell. Ask a qualified coach to check your form. Muscles grow during recovery too—sleep and rest matter.</Small></Card>
      </>}

      {tab==="Food" && <>
        <Text style={s.eyebrow}>NUTRITION</Text><Text style={s.hero}>Fuel your day</Text>
        <Text style={s.sub}>Balanced, affordable meal ideas. No strict calorie targets.</Text>
        {meals.map(([a,b])=><Card key={a}><Text style={s.eyebrow}>{a.toUpperCase()}</Text><Text style={s.body}>{b}</Text></Card>)}
        <Card><Heading>Helpful habits</Heading>
          <Text style={s.bullet}>• Eat regular meals and snacks; add portions according to hunger and activity.</Text>
          <Text style={s.bullet}>• Include protein foods such as dal, beans, paneer, yoghurt, milk, nuts, or eggs if you eat them.</Text>
          <Text style={s.bullet}>• Include carbohydrates for energy and a variety of fruits and vegetables.</Text>
          <Text style={s.bullet}>• Avoid mass-gainer products or supplements unless a qualified health professional recommends them.</Text>
          <Text style={s.bullet}>• If you are concerned about your weight or growth, talk with a healthcare professional who can assess your needs.</Text>
        </Card>
      </>}

      {tab==="Progress" && <>
        <Text style={s.eyebrow}>YOUR CONSISTENCY</Text><Text style={s.hero}>Progress</Text>
        <Card><Heading>Today's habits</Heading><Text style={s.big}>{count}<Text style={s.muted}> / 5</Text></Text><View style={s.track}><View style={[s.fill,{width:`${count*20}%`}]} /></View><Small>Progress is about consistency, not perfection.</Small></Card>
        <Card><Heading>Workout checkmarks</Heading><Text style={s.big}>{dayCount}</Text><Small>Exercises marked complete in your training plan.</Small></Card>
        <Card><Heading>Water check-in</Heading><Text style={s.big}>{water}<Text style={s.muted}> glasses</Text></Text><View style={s.two}><Button title="−" secondary onPress={()=>setWater(Math.max(0,water-1))}/><Button title="+ 1 glass" onPress={()=>setWater(water+1)}/></View><Small>Use thirst and your activity as a guide; needs vary.</Small></Card>
        <Card><Heading>Sleep note</Heading><TextInput value={sleep} onChangeText={setSleep} placeholder="How did your sleep feel?" placeholderTextColor={C.muted} style={s.input}/></Card>
        <Card><Heading>Personal note</Heading><TextInput value={notes} onChangeText={setNotes} placeholder="Write a small goal or reflection..." placeholderTextColor={C.muted} multiline style={[s.input,{minHeight:90,textAlignVertical:"top"}]}/></Card>
        <Button title="Reset today's habit checkmarks" secondary onPress={()=>Alert.alert("Reset checkmarks?","This will clear today's five habit ticks.",[{text:"Cancel",style:"cancel"},{text:"Reset",style:"destructive",onPress:()=>setChecked({})}])}/>
      </>}
      <View style={{height:24}}/>
      <Text style={s.footer}>GLOW & GROW  ·  HEALTH FIRST</Text>
    </ScrollView>
    <View style={s.nav}>{tabs.map(t=><TouchableOpacity key={t} onPress={()=>setTab(t)} style={s.navItem}><Text style={[s.navIcon,tab===t&&{color:C.accent}]}>{({Home:"⌂",Face:"✧",Fitness:"↗",Food:"◒",Progress:"▥"})[t]}</Text><Text style={[s.navText,tab===t&&{color:C.accent}]}>{t}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},top:{paddingHorizontal:22,paddingTop:12,paddingBottom:12,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderColor:C.line},
 brand:{fontSize:20,fontWeight:"900",letterSpacing:2,color:C.text},small:{fontSize:12,lineHeight:18,color:C.muted},avatar:{width:38,height:38,borderRadius:19,backgroundColor:C.panel2,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:C.line},
 content:{padding:20,paddingBottom:8},eyebrow:{fontSize:10,fontWeight:"800",letterSpacing:2,color:C.accent,marginBottom:7},hero:{fontSize:32,fontWeight:"900",color:C.text,letterSpacing:-1},sub:{fontSize:14,color:C.muted,lineHeight:21,marginTop:5,marginBottom:18},
 card:{backgroundColor:C.panel,borderRadius:18,borderWidth:1,borderColor:C.line,padding:17,marginBottom:13},heroCard:{borderColor:"#3C4C35"},heading:{fontSize:17,fontWeight:"800",color:C.text,marginBottom:10},big:{fontSize:38,fontWeight:"900",color:C.accent,marginVertical:5},muted:{color:C.muted,fontSize:17},track:{height:7,backgroundColor:C.line,borderRadius:5,overflow:"hidden",marginVertical:12},fill:{height:7,backgroundColor:C.accent,borderRadius:5},
 checkRow:{flexDirection:"row",alignItems:"center",paddingVertical:9,gap:11},check:{width:21,height:21,borderWidth:1,borderColor:"#536078",borderRadius:7,alignItems:"center",justifyContent:"center"},checkOn:{backgroundColor:C.accent,borderColor:C.accent},rowText:{fontSize:14,color:C.text,flex:1},two:{flexDirection:"row",gap:10,marginTop:12},tile:{backgroundColor:C.panel,borderRadius:16,padding:15,borderWidth:1,borderColor:C.line},tileIcon:{fontSize:25,color:C.accent,marginBottom:12},tileTitle:{fontSize:14,fontWeight:"800",color:C.text,marginBottom:4},body:{fontSize:14,color:C.text,lineHeight:22},bullet:{fontSize:13,color:C.text,lineHeight:21,marginBottom:8},
 button:{backgroundColor:C.accent,borderRadius:12,paddingVertical:13,paddingHorizontal:16,alignItems:"center",justifyContent:"center",marginTop:10},buttonSecondary:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.line},buttonText:{fontSize:14,fontWeight:"800",color:C.accentText},photo:{width:"100%",height:260,borderRadius:14,marginVertical:12},tipBox:{backgroundColor:C.panel2,borderRadius:12,padding:13,marginTop:12},tipTitle:{fontSize:10,fontWeight:"900",letterSpacing:1.5,color:C.accent,marginBottom:7},photoEmpty:{height:150,backgroundColor:C.panel2,borderRadius:14,alignItems:"center",justifyContent:"center",marginVertical:12,borderWidth:1,borderColor:C.line,borderStyle:"dashed"},option:{flexDirection:"row",alignItems:"center",gap:10,paddingVertical:9},radio:{width:17,height:17,borderRadius:9,borderWidth:1,borderColor:C.muted},radioOn:{backgroundColor:C.accent,borderColor:C.accent},cardHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},input:{backgroundColor:C.panel2,borderColor:C.line,borderWidth:1,borderRadius:11,padding:12,color:C.text,marginTop:8},footer:{textAlign:"center",fontSize:9,letterSpacing:2,color:C.muted,marginVertical:14},nav:{flexDirection:"row",backgroundColor:"#10151E",borderTopWidth:1,borderColor:C.line,paddingTop:9,paddingBottom:7},navItem:{flex:1,alignItems:"center",gap:3},navIcon:{fontSize:19,color:C.muted},navText:{fontSize:10,color:C.muted,fontWeight:"700"}
});
export default App;
