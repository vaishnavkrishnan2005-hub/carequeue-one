// Desktop test of the production ESP32 transition rules, without a Wi-Fi board.
#include "../CareQueueUnits/QueueCore.h"
#include <assert.h>
#include <iostream>
using namespace cq;
int main(){
  for(int r=0;r<ROOMS;r++){
    State local={};local.active=true;
    auto &room=local.rooms[r];
    assert(local.accept(r,Walk)&&local.accept(r,Walk));
    int first=r*1000+1;
    assert(!room.started&&!room.at(0)&&room.at(1)==first&&!room.call);
    assert(!local.accept(r,Miss)&&!local.accept(r,Repeat));
    assert(local.accept(r,Next,1800000000)&&room.started&&!room.call);
    assert(!room.at(0)&&room.at(1)==first&&room.waitingCount()==2);
    State reboot;memcpy(&reboot,&local,sizeof(local));
    assert(reboot.accept(r,Next)&&reboot.rooms[r].at(0)==first);
    assert(local.accept(r,Next)&&room.at(0)==first&&room.at(1)==first+1&&room.call==1);
    assert(local.accept(r,Miss)&&room.m==1&&room.at(0)==first+1);
    assert(local.accept(r,Next)&&!room.at(0));
    assert(local.accept(r,Walk)&&!room.at(0)&&room.at(1)==first+2);
    assert(local.withdraw(r,first+2,14)&&room.n==0);
    assert(local.accept(r,Recall)&&room.at(1)==first&&!room.at(0));
    assert(local.accept(r,Next)&&room.at(0)==first);
  }
  State w={}; w.active=true;
  assert(w.accept(0,Walk)&&w.accept(0,Online,1));
  assert(w.withdraw(0,2,2)&&w.rooms[0].n==1&&w.log[2].op==Cancel);
  assert(!w.withdraw(0,2,2));
  assert(w.accept(0,Next)&&w.accept(0,Next));
  assert(w.withdraw(0,1,3)&&w.log[5].op==Kept);
  assert(w.accept(0,Miss)&&w.withdraw(0,1,4)&&!w.rooms[0].m);
  assert(w.accept(0,Walk)&&w.rooms[0].at(1)==3&&!w.rooms[0].at(0));
  State s={};s.active=true;
  assert(ROOMS==1&&!s.accept(1,Walk)&&!s.accept(2,Walk));
  assert(parse("A001")==1&&!parse("B001")&&!parse("C001"));
  assert(!s.accept(0,Walk,0,true));
  assert(s.accept(0,Next)&&s.accept(0,Walk)&&!s.rooms[0].at(0));
  assert(s.accept(0,Next)&&s.accept(0,Halt)&&!s.accept(0,Next));
  assert(s.accept(0,Unhalt)&&s.accept(0,Repeat));
  assert(s.acknowledge(s.count));
  while(!s.rooms[0].full())assert(s.accept(0,Walk));
  assert(!s.accept(0,Walk));
  assert(s.accept(0,Online,99)&&s.log[s.count-1].op==Full);
  while(s.count<MAX_EVENTS)assert(s.accept(0,Repeat));
  assert(!s.accept(0,Next));
  std::cout<<"Room 04 queue tests passed\n";
}
