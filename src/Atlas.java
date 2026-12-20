package relict;
import org.bukkit.*;
import org.bukkit.plugin.java.JavaPlugin;
import java.awt.image.BufferedImage;
import java.io.*;
import java.util.*;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.concurrent.*;
import javax.imageio.ImageIO;

public final class Atlas extends JavaPlugin {
 static final int SIZE=1800,T=256;
 int x0,z0,nx,nz,cursor,live,active,nextTile;
 World world;
 BufferedImage[] tiles=new BufferedImage[64];
 BitSet changed=new BitSet();
 Map<Material,Integer> palette=new EnumMap<>(Material.class);
 ExecutorService io;
 volatile boolean sending;
 volatile int retry=-1;
 HttpClient client;
 String url,secret;
 boolean initial;
 public void onEnable(){
  saveDefaultConfig();secret=getConfig().getString("secret","").trim();url=getConfig().getString("endpoint","");
  if(secret.length()<32||!url.startsWith("https://")){getLogger().warning("Set an HTTPS endpoint and a 32+ character secret in plugins/RelictAtlas/config.yml and restart.");return;}
  client=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
  io=Executors.newSingleThreadExecutor();
  initial=getConfig().getBoolean("scan-generated",true);
  getServer().getScheduler().runTaskTimer(this,this::step,200L,Math.max(1,getConfig().getInt("scan-ticks",4)));
  getServer().getScheduler().runTaskTimer(this,this::flush,400L,100L);
 }
 public void onDisable(){if(io!=null)io.shutdownNow();}
 void step(){
  World w=getServer().getWorld("heartlands");if(w==null){if(active++%300==0)getLogger().warning("Waiting for world heartlands");return;}
  WorldBorder border=w.getWorldBorder();Location center=border.getCenter();
  if(Math.abs(border.getSize()-SIZE)>.001){if(active++%300==0)getLogger().warning("Expected border diameter 1800. Paused.");world=null;return;}
  int left=(int)Math.ceil(center.getX()-900-.5),top=(int)Math.ceil(center.getZ()-900-.5);
  if(world==null||world!=w||x0!=left||z0!=top){
   world=w;x0=left;z0=top;nx=((left+1799)>>4)-(left>>4)+1;nz=((top+1799)>>4)-(top>>4)+1;cursor=live=0;changed.clear();
   for(int i=0;i<64;i++)tiles[i]=new BufferedImage(T,T,BufferedImage.TYPE_INT_ARGB);
   restore();getLogger().info("Heartlands atlas starts at "+left+", "+top);
  }
  if(initial&&cursor<nx*nz){scan(cursor++,true);if(cursor==nx*nz)getLogger().info("Initial Heartlands scan complete.");}
  for(int k=0;k<256;k++){int i=live++%(nx*nz);if(live>=nx*nz)live=0;if(scan(i,false))break;}
 }
 boolean scan(int i,boolean load){
  int cx=(x0>>4)+i%nx,cz=(z0>>4)+i/nx;
  boolean loaded=world.isChunkLoaded(cx,cz);
  if(!loaded&&(!load||!world.isChunkGenerated(cx,cz)||!world.loadChunk(cx,cz,false)))return false;
  try{
   for(int x=Math.max(cx*16,x0);x<Math.min(cx*16+16,x0+SIZE);x++)
    for(int z=Math.max(cz*16,z0);z<Math.min(cz*16+16,z0+SIZE);z++){
     var b=world.getHighestBlockAt(x,z);int h=b.getY();
     if(b.getType().isAir()&&h>world.getMinHeight())b=world.getBlockAt(x,--h,z);
     int c=palette.computeIfAbsent(b.getType(),Atlas::color);
     double light=Math.max(.77,Math.min(1.17,1+(h-70)*.003))+(((x*13+z*7)&3)-1)*.012;
     int pixel=0xff000000;for(int j=0;j<=16;j+=8)pixel|=Math.min(255,(int)(((c>>j)&255)*light))<<j;
     int dx=x-x0,dz=z-z0,id=dx/T+8*(dz/T),a=dx%T,d=dz%T;
     if(tiles[id].getRGB(a,d)!=pixel){tiles[id].setRGB(a,d,pixel);changed.set(id);}
    }
  }finally{if(!loaded)world.unloadChunkRequest(cx,cz);}
  return true;
 }
 static int color(Material m){
  String n=m.name();String[] dyes={"WHITE","ORANGE","MAGENTA","LIGHT_BLUE","YELLOW","LIME","PINK","GRAY","LIGHT_GRAY","CYAN","PURPLE","BLUE","BROWN","GREEN","RED","BLACK"};
  int[] colors={0xeeeae0,0xdf782d,0xbc4bb3,0x68b5db,0xf2cc48,0x91bc43,0xe29ab4,0x51525b,0xaba9a4,0x298e91,0x8048ad,0x4255a1,0x835639,0x567234,0xbc4432,0x252329};
  for(int i=0;i<16;i++)if(n.startsWith(dyes[i]+"_"))return colors[i];
  String[] keys={"WATER|KELP|SEAGRASS","LAVA|MAGMA","SNOW|QUARTZ|BIRCH|CALCITE","ICE|GLASS","CHERRY","LEAVES|VINE|MOSS","GRASS|FERN|WHEAT|BAMBOO","SAND|END_STONE","DEEPSLATE|BLACKSTONE|OBSIDIAN","STONE|ANDESITE|GRAVEL|IRON","BRICK|GRANITE|TERRACOTTA","GOLD|HAY","DIRT|MUD|PATH|FARMLAND","SPRUCE|DARK_OAK","OAK|PLANK|WOOD|LOG|CHEST|BARREL","COPPER|PRISMARINE"};
  int[] rgb={0x396da1,0xed6325,0xe9e5d7,0x97ccdb,0xe5a9bd,0x416932,0x81a94f,0xe0ce96,0x434451,0x969595,0xad624b,0xe6b94c,0x916b4c,0x61442d,0xba8d54,0x558e83};
  for(int i=0;i<keys.length;i++)for(String k:keys[i].split("\\|"))if(n.contains(k))return rgb[i];return 0x867c77;
 }
 File cache(int id){return new File(getDataFolder(),x0+"_"+z0+"_"+id+".png");}
 void restore(){for(int i=0;i<64;i++)try{File f=cache(i);if(f.exists()){var img=ImageIO.read(f);if(img!=null&&img.getWidth()==T&&img.getHeight()==T)tiles[i]=img;}}catch(IOException ignored){}}
 void flush(){
  if(sending||world==null||getServer().getWorld("heartlands")!=world)return;
  if(retry>=0){changed.set(retry);retry=-1;}
  int candidate=changed.nextSetBit(nextTile);final int id=candidate<0?changed.nextSetBit(0):candidate;if(id<0)return;nextTile=(id+1)%64;changed.clear(id);
  var copy=new BufferedImage(T,T,BufferedImage.TYPE_INT_ARGB);copy.setData(tiles[id].getData());
  String endpoint=url+"&x="+x0+"&z="+z0+"&tile="+id;File f=cache(id);sending=true;
  io.submit(()->{try{
   var bytes=new ByteArrayOutputStream();ImageIO.write(copy,"png",bytes);
   var req=HttpRequest.newBuilder(URI.create(endpoint)).timeout(Duration.ofSeconds(20)).header("Authorization","Bearer "+secret).header("Content-Type","image/png").POST(HttpRequest.BodyPublishers.ofByteArray(bytes.toByteArray())).build();
   int status=client.send(req,HttpResponse.BodyHandlers.discarding()).statusCode();
   if(status!=200)throw new IOException("HTTP "+status);
   java.nio.file.Files.write(f.toPath(),bytes.toByteArray());
  }catch(Exception e){retry=id;getLogger().warning("Atlas upload failed: "+e.getMessage());}finally{sending=false;}});
 }
}
