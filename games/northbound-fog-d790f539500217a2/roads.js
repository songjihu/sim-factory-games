/* 雾线以北 · 纸地图。路网目录在离线设计工具中生成并逐个穷举验证。 */
(() => {
'use strict';
const DATA=[[5,2,15,9,[[6]],"6eeec7ffbd7f9015100010000",[],[],0,-1,[3],1,0,[0,8]],[5,1,14,9,[[9]],"2aeec06ffd03ffd2efbd03901",[],[],0,-1,[6],18,0,[4,7]],[5,19,5,10,[[17]],"406ec56ffd7fffd7bffd103b9",[],[],0,-1,[6],15,0,[18,13]],[5,3,5,12,[[13]],"6eeec53fd53affd2effd2bbb9",[],[],0,-1,[14],17,0,[6,11]],[5,21,5,14,[[13]],"6aaec500797eed07ff903bba8",[],[],0,-1,[4],11,0,[12,22]],[5,5,19,14,[[20]],"06ac06fed07fffc57ffd3bbb9",[],[],0,-1,[16],18,0,[7,17]],[5,24,5,11,[[16]],"6eac07fad07febc3bd0502ba9",[],[],0,-1,[1],17,0,[22,12]],[5,23,5,12,[[18]],"040006f8047feed7fbd539039",[],[],0,-1,[20],19,0,[10,12]],[5,15,0,15,[[23],[12]],"6aee85057c7effd7fffd3bbb9",[],[],0,-1,[2],5,0,[17,18,3]],[5,24,21,15,[[8],[6]],"406c07effc7ff953fbad01029",[],[],0,-1,[17],2,0,[13,18,11]],[5,21,9,16,[[15],[0]],"6eeec7ff957ffe93ffd02bbb8",[],[],0,-1,[23],8,0,[18,7,13]],[5,4,21,15,[[11],[5]],"6eee87fffc7bffd3ebf901010",[],[],0,-1,[0],2,0,[17,18,7]],[5,0,15,17,[[6],[13]],"6eeec7fffd3ffbd2fd0503b81",[],[],0,-1,[3,1],10,0,[5,4,2]],[5,1,21,14,[[7],[12]],"684007afc03efb807fc02bbb8",[],[],0,-1,[8,11],17,0,[18,22,13]],[5,3,0,15,[[22],[17]],"6eac07d07c7fad57fefd13bb9",[],[],0,-1,[10,16],12,0,[18,13,15]],[5,19,21,18,[[13],[0]],"6aeec50579507d0507fc3abb9",[],[],0,-1,[12,7],4,0,[8,17,3]],[5,23,3,12,[[13],[6]],"6eaec17efd2bffd407fd3abb9",[],[],0,-1,[22,11],8,0,[14,7,9]],[5,21,14,13,[[0],[3]],"6eaec5503d7fc057f96d39039",[],[],0,-1,[12,8],4,0,[16,15,17]],[5,10,14,18,[[0],[3]],"6aeac7efed7d7fd7fffd39391",[],[],0,-1,[15,16],17,0,[8,6,12]],[5,19,22,15,[[3],[7]],"0406c6febd57d057ffe913b90",[],[],0,-1,[16,10],6,0,[15,11,5]],[6,18,17,20,[[13],[32]],"6c44047d7bed53fefd7affd5507fd512bbb9",[],[],0,-1,[21,8],11,0,[1,29,27]],[6,5,1,18,[[23],[15]],"2eeeec2ffff9453ffc7d07fd7befbd103ba9",[],[],0,-1,[2,29],7,0,[3,4,27]],[6,2,31,20,[[17],[35]],"2aeac400503d403eed7c07bd7febed3bbab9",[],[],0,-1,[27,10],15,0,[3,30,33]],[6,30,34,18,[[12],[22]],"04068007c7ec6fd7fd7ffffd7d3d553babb9",[],[],0,-1,[29,17],27,0,[11,10,24]],[6,34,3,20,[[19],[15]],"002c6c6aeff9507fd07efbfc7fd079393ab8",[],[],0,-1,[7,22],30,0,[28,20,26]],[6,6,34,18,[[20],[22]],"02aec0402bd07eaed43d6ffd03bff9000390",[],[],0,-1,[15,33],23,0,[18,16,29]],[6,35,6,17,[[22],[4],[3]],"6eeeec3bfbf90050502afaf82e90500102b8",[],[],0,-1,[8,5],0,0,[16,1,7]],[6,35,6,15,[[16],[11],[8]],"6eec047bffed507ffd3efd7d0397d50003b9",[],[],0,-1,[15,0],3,0,[2,28,7]],[6,0,35,18,[[18],[26]],"6eac007901007c00007900407eeed03bbbb8",[],[],0,-1,[28,19],7,0,[31,27,30,25]],[6,0,11,16,[[20],[9]],"6e86ac7d07ed57efbd7fd5057bbd01100380",[],[],0,-1,[13,21],19,0,[24,26,3,7]],[6,23,12,16,[[33],[25],[31]],"02ec004057ec7ebff957efbc7ffd6d393bb9",[],[],0,-1,[19,21],29,0,[28,20,35,13]],[6,1,11,17,[[9],[3],[16]],"46eeec3ffd7d6bffd5107bb94078003a9000",[],[],0,-1,[21,2],7,0,[8,14,15,13]],[6,3,30,22,[[16],[19]],"6802ac3c406c07fabd69eefd76bd7d390391",[],[],0,-1,[28,31],26,0,[13,22,17,25]],[6,2,32,19,[[5],[27]],"2ac6ec1035d5007ffd06ffd52b3ff5003bb9",[],[],0,-1,[29,19],35,0,[22,28,14,23]],[6,24,17,19,[[13],[1],[4]],"62eee816bbd05d006c7faaed390079002890",[],[],0,-1,[22,29],8,0,[23,25,28,9]],[6,35,24,20,[[17],[9],[13]],"0006e86ec7f83ffffd4b6d7d102d7d028bb9",[],[],0,-1,[12,34],3,0,[28,6,11,16]],[6,4,29,19,[[13],[9]],"4eeec07bfdf47afef5107f7d007bf9229010",[],[],0,-1,[10,28],16,0,[27,7,22,0]],[6,31,3,19,[[27],[17]],"02aaec2d007d0584fd01076d06c7fd0133a9",[],[],0,-1,[29,21],34,0,[28,5,22,35]],[6,33,0,22,[[21],[29],[3]],"6ceeec2b97fd6d07f53bebd5007ff90abba9",[],[],0,-1,[32,8],15,0,[16,4,27,5]],[6,29,3,22,[[33],[30],[26]],"46ee887b79007ed00077fec05ffffc3b9939",[],[],0,-1,[35,22],7,0,[8,34,9,2]],[6,11,18,19,[[17],[27]],"406aec6ebee93be6bd4055057effed39b391",[],[],0,-1,[31,7],13,0,[15,8,14,9]],[6,31,6,15,[[15],[9]],"66eea84f7fec7fd7711ebf903d03ac018001",[],[],0,-1,[11,7],14,0,[10,19,13,17]],[6,29,0,19,[[11],[28],[19]],"6ee86c79407d5dfc7d7bd7dd2bfbd1039039",[],[],0,-1,[18,5],7,0,[1,4,26,25]],[6,35,3,21,[[17],[16],[26]],"0006ec006bc56cbb7d3d507d37bedd2aabb9",[],[],0,-1,[15,11],8,0,[10,34,33,4]],[6,30,1,20,[[33],[11]],"6aeac4107c3d2c7ff507fffd6fb9ec3baab9",[],[],0,-1,[23,19],26,0,[20,22,35,9]],[6,4,32,21,[[22],[14]],"2ee2ec07ffbd2fedad03fcfd007f9902bb39",[],[],0,-1,[33,9],26,0,[1,27,29,8]],[6,23,0,22,[[35],[16],[3]],"68eeac6d3fed57bbb93d05fc2b6ffd0013b9",[],[],0,-1,[33,13],15,0,[21,9,8,28]],[6,0,11,20,[[18],[20],[35]],"66a8446f006d6beed57bfd7d503351100039",[],[],0,-1,[10,16],13,0,[21,27,7,22]],[6,1,11,19,[[8],[21],[22]],"6eac047fed6d3d7fd503fbfd2a907d0002b9",[17,7],[],0,-1,[34,29],19,0,[28,9,2,35]],[6,5,34,22,[[15],[27],[24]],"06eec407fff96fff903ffbe86ffef83bbb90",[33,31],[],0,-1,[13,1],14,0,[9,18,19,12]],[6,23,32,19,[[15],[12],[25]],"00006c6c007d7feefd7ffff97d7b903b9000",[26,24],[],0,-1,[27,11],5,0,[10,7,28,16]],[6,24,3,19,[[8],[20],[16]],"06c4046fd3ed7ffeb97ffd403ffffc2bbb91",[10,12],[],0,-1,[32,19],33,0,[26,13,27,1]],[6,32,17,18,[[27],[19],[10]],"6eeee87c77d057fff43bd7d505fdfd033bb9",[26,9],[],0,-1,[7,3],29,0,[18,34,0,6]],[6,5,6,20,[[16],[27],[19]],"02eeec402ffd1ec3f505d04905fcfd2a9bb9",[26,10],[],0,-1,[3,23],25,0,[4,29,32,33]],[6,0,34,21,[[3],[8],[21]],"6eeeec7ffffd797ffd107fd5003ff9000110",[14,2],[],0,-1,[15,11],12,0,[10,6,26,22]],[6,5,24,17,[[10],[29],[32]],"2c06ec03affd6eeffd3fd7fd2ffffd03bbb9",[28,23],[],0,-1,[35,19],27,0,[20,14,9,33]],[6,17,30,20,[[3],[1],[26]],"6eece83bdfbd006d0502fbed6fd051383828",[20,2],[],0,-1,[9,0],4,0,[5,10,21,11]],[6,0,32,21,[[9],[22],[33]],"2eeee42fbff92d07d007c7bc6fdf1c139b89",[34,29],[],0,-1,[26,3],11,0,[5,23,16,7]],[6,31,17,21,[[13],[15],[9]],"2eaeec0507fd6beffd7bfbbd7bd0013892a1",[4,24],[],0,-1,[23,12],5,0,[20,19,21,11]],[6,12,31,22,[[10],[17],[14]],"686eac7ffb3c36dc050797ed0507f82bab90",[22,11],[],0,-1,[27,34],3,0,[33,20,2,29]],[6,3,32,20,[[15],[20],[35]],"006ee80e3fd46d07fd7feffd3bfb7d003ab9",[27,33],[],0,-1,[24,16],12,0,[8,25,13,10]],[6,4,6,19,[[23],[21],[8]],"6eaa2c3ffe8507f7ed6fdafd7d107d3902b9",[14,11],[],0,-1,[2,35],9,0,[0,29,7,1]],[6,17,1,18,[[28],[19],[14]],"6eaec03fc7fc07fffd2f6fdd07d7e902ba90",[20,22],[],0,-1,[6,15],11,0,[10,4,27,23]],[6,2,34,15,[[0],[18],[26]],"6eac006503805bc0043f56ed05fefd03aba9",[19,1],[],0,-1,[7,32],28,0,[29,33,27,23]],[6,34,24,17,[[23],[15],[19,8]],"2c002c6fc06d7ffefd57bfd57d057d3ba939",[],[],0,-1,[10,25],6,0,[11,30,22,13]],[6,30,4,15,[[20],[8,16],[1]],"6eaaec7feefd7bfff9507f907eb900390000",[],[],0,-1,[22,9],12,0,[15,13,21,10]],[6,18,5,18,[[24],[28,10],[29]],"68006c502ed5506bfd7ebad57d6efd3bbbb9",[],[],0,-1,[22,19],27,0,[34,35,26,15]],[6,11,18,17,[[22],[10,7],[1]],"6eeec07fffd457bff9556fb85793ec390039",[],[],0,-1,[19,13],2,0,[15,25,20,8]],[7,35,3,20,[[37],[40],[24,12]],"02e6804003dae90005050002bef800403fc6eeeef939bbb90",[],[],0,-1,[9,19],42,0,[26,47,39,43]],[7,27,35,18,[[11],[9,25],[22]],"406eee07e7dd507affdf847ed79557bbfed7f807f939baa90",[],[],0,-1,[21,3],12,0,[5,31,20,2]],[7,45,7,20,[[41],[37,42],[29]],"406aec45056bfd7ef90793f9047c0506ffd6fefffd3bbbbb9",[47,38],[],0,-1,[27,43],35,0,[44,34,32,21]],[7,0,46,20,[[10,38],[19],[48]],"6aeeeac103fd0504053ad6fad4057907fed102bffd00003b9",[27,34],[],0,-1,[32,31],4,0,[40,3,33,39]],[7,46,4,22,[[38],[31],[3,13]],"2ae46c0017b7bc6f103ad17dc40503b9bc4403fef93a9ab90",[],[],0,-1,[33,5],1,0,[22,18,12,37]],[7,42,2,18,[[38],[23,39],[8]],"66c2eac1fd07d16ffed797bffd50367b8503dfeafc3bbbab9",[],[],0,-1,[30,21],17,0,[24,29,28,9]],[6,33,2,18,[[20],[8,22],[4]],"206acc36fae93adff806fbfd6c7ffd3bbbb9",[3,9],[],0,-1,[16,14],35,0,[29,34,7,26]],[6,33,17,17,[[21,35],[9],[5]],"2aeeac006d056c7bac6d7efd3a77ed001bb9",[4,11],[],0,-1,[16,23],26,0,[34,32,20,27]],[7,1,45,20,[[3],[16,11],[39]],"06e6ec06ad4f90107bd6c6e2fdf97907bf850266d03aa1b90",[],[],0,-1,[25,4],12,0,[8,33,5,18]],[7,44,6,22,[[30],[46,24],[19]],"06eeee407bafbd6900695107cd0506b7fed03fffd1003bb90",[],[],0,-1,[4,5],39,0,[45,47,13,38]],[7,35,4,21,[[39],[21,29],[16]],"006e8004076fc47effbf93ffd0106ffdc007bfffec3b93b39",[22,9],[],0,-1,[36,45],17,0,[24,42,11,46]],[7,46,3,23,[[36],[15,29],[7]],"2ee6e806fbbbe87e4007c6ffea90779c0007feb4003b9b900",[45,35],[],0,-1,[37,11],21,0,[4,31,9,10]],[7,35,6,23,[[21],[26],[34]],"406806c3ed06bd6fbafed7d02ffd17c03bd6f900053b82aa9",[],[36,14],0,-1,[43,32],9,0,[37,30,8,42]],[7,48,4,20,[[38],[40],[27]],"6c06aac53ef805507d02d3effead6ffff853ffffe903bbbb8",[],[37,41],0,-1,[36,13],16,0,[31,44,9,5]],[6,0,23,20,[[8],[18],[32]],"6eeeac7d7d017fffc47fbffd5505793babb8",[],[7,6],0,-1,[25,16],13,0,[14,3,9,12]],[6,24,5,17,[[32],[8],[2]],"6eeeec3bd53d06d1056ffc6d7ffbf93b9038",[],[7,13],0,-1,[20,18],27,0,[1,10,19,21]],[7,14,45,21,[[10],[20],[18]],"6ec46ec557ffd47f3ff9577ffffd17bff693d07e90012ab90",[],[16,27],0,-1,[39,38],8,0,[32,19,21,1]],[7,3,45,20,[[1],[25],[41]],"6eeeeec3d3bf397d061003fef40003ffbc0007d06c029b8b9",[],[33,9],0,-1,[30,7],38,0,[29,23,37,0]],[7,1,34,17,[[17,15],[4],[13]],"2eeeeac6fffbed7bbfefd5007fbd3eeb90103f80402abaab8",[],[3,12],0,-1,[8,7],2,0,[14,18,26,9]],[7,21,27,18,[[36],[44,24],[47]],"0406a806fefc007d7d1007d7d02c7fffc057ff97c53bbabb9",[],[30,42],0,-1,[16,32],7,0,[22,29,37,35]],[7,47,3,20,[[40],[26],[15]],"2c0400003afec46fefc7d6fb7bfd7d050557b8f6bd1003bb9",[],[17,10],0,-1,[39,27],33,0,[45,23,37,48]],[7,2,21,17,[[7],[23],[30]],"6eec0005befec03efbbd06ed00347d682b93f900002900000",[],[36,29],0,-1,[9,17],10,0,[22,8,16,3]],[6,30,3,20,[[20,25],[8],[16]],"6ec2a82bbec50078792ebbf57fbaf9190010",[],[18,5],0,-1,[21,29],28,0,[27,22,15,23]],[6,1,35,19,[[7,11],[16],[23]],"6eae6c3bfff9507d7c76fff93fb9bc010001",[],[29,6],0,-1,[26,4],27,0,[2,9,0,21]],[7,13,28,23,[[18],[9],[14]],"680006c7fc007d7ef6eb97ff9e803ebad0003d05000290100",[],[23,6],0,-1,[32,20],12,0,[25,7,5,1]],[7,21,47,20,[[29],[42],[38]],"002c06c000507507edab56efffa97fff50477d7bad33b9039",[],[28,41],0,-1,[16,23],31,0,[30,32,45,17]],[7,21,48,17,[[37],[43],[46,38]],"66c68007ed50006fcc0683ff3ed0045057c6ffeff93abb938",[],[42,47],0,-1,[14,9],25,0,[15,16,8,32]],[7,13,14,23,[[33,47],[43],[28]],"4406eec7bed3fd6d7fbed3797ed57fbffd177debd033bbb90",[],[36,45],0,-1,[10,18],20,0,[17,19,22,3]],[7,13,48,23,[[11],[22],[32]],"40006ac7c6e9017ff90447fd06fd57baffd7d0053d3baa901",[],[],0,21,[17,28],26,0,[30,42,29,31]],[7,4,28,24,[[8],[36],[44]],"0006c0406ebfad6f901057faa8017d000407feeebc3bbb901",[],[],0,39,[22,14],45,0,[46,21,11,38]],[6,12,2,18,[[20],[11],[8]],"2eeeec07fffd43fffd3affb9407fc03abbb8",[],[],0,15,[23,4],26,0,[3,9,7,27]],[6,32,11,17,[[20],[7],[3]],"6eeec07ffd7c57fd7d7fffbd7bd501103b80",[],[],0,4,[25,13],12,0,[24,16,1,33]],[7,2,28,22,[[26],[10],[24]],"002e6c0007fd6442c7fe9503ffd07eedffc283b3b90000000",[],[],0,11,[5,20],33,0,[39,32,13,17]],[7,20,47,21,[[10],[26],[31]],"006a6c02afefbc003ffed0287d7d07efbf96bdffd03ab9110",[],[],0,34,[18,24],30,0,[9,44,25,37]],[7,3,42,24,[[7],[15],[45]],"6aeeeec507d3fd7efd07d7d5507d3fffaf907fd0502bbbab8",[38,22],[],0,16,[21,23],36,0,[30,10,37,33]],[7,34,1,23,[[45],[20],[5]],"6eaeeec3bafbbd0047eed06bffd56907ffd50079793803a90",[2,25],[],0,4,[33,0],41,0,[32,3,7,10]],[7,6,45,21,[[3],[27],[33]],"02a6eec004afb906966d06d07ffc6907ffd5007fbc1003bb9",[],[],0,41,[12,31],48,0,[47,25,32,38]],[7,44,0,20,[[22],[14],[3]],"2eeeec06fbf7d06ff93547fd007d3e502bc03bc0000039000",[],[],0,16,[29,11],8,0,[45,12,38,9]],[6,3,24,21,[[11],[29],[27]],"46aeec3d03fd2bc6fd447ffd7fffd53bbbb9",[],[35,31],0,32,[16,20],17,0,[21,15,22,26]],[6,32,4,19,[[12],[7],[15]],"6ec6c47ffffd7bbbf97ac050507c7c3abbb9",[],[9,14],0,13,[20,0],19,0,[17,26,16,1]],[7,14,4,24,[[32],[40],[33]],"000006c40007f572e2ff93d505502b9ebfc0003bfd0000029",[],[],0,41,[17,34],20,0,[6,15,29,30]],[7,34,2,22,[[10],[24],[15]],"2eeec8007f7d0027ffd0007ffd0007fbbed03d007d001aab9",[],[],0,22,[11,3],29,0,[30,4,33,16]],[7,28,13,23,[[44],[46,18],[33]],"6eeea2c73f5005105feed7ebd6393c6ebbd6fff9e93bbbab8",[],[],0,39,[42,5],30,0,[10,37,7,29]],[7,28,27,23,[[30],[34,46],[5]],"680002c38c003d007ee556ef7f7d3bfff7d7bbffd11003939",[],[],0,48,[21,17],24,0,[38,32,16,31]],[7,28,13,24,[[37],[15],[18]],"02ec6ac007fd056effd057d7bd017fd01007fd00003b90000",[],[],16,-1,[3,21],23,0,[24,36,25,30]],[7,27,28,21,[[11],[17],[44]],"0006eec00057d5002fffd4007bd17eed0103ffd06c013bab9",[],[],11,-1,[29,13],26,0,[3,25,30,36]],[6,35,3,21,[[31],[21],[16]],"402ec07eeffc7fbffd3d07bd07ebed03bab9",[],[],9,-1,[7,19],14,0,[10,8,11,33]],[6,2,34,21,[[5],[15],[28]],"06eeec07fffd2fff956fd56d7bfbd53a9039",[],[],11,-1,[13,25],24,0,[26,18,19,32]],[7,48,4,20,[[30],[15],[1]],"6aeeeac7fbd3ad7bfd001503d6a85affd007aad7e810039b9",[],[],10,-1,[29,14],10,0,[28,9,21,32]],[7,47,14,23,[[33],[13],[10]],"6eec06c5f3b8fd350407d2d6febd07fdffd4bfabbd1010039",[],[],10,-1,[3,39],25,0,[32,37,19,31]],[7,4,7,23,[[27],[31],[35,23]],"4006e807eafd007907bc07ae907c503eefd5007ff93aab910",[],[],10,-1,[42,8],14,0,[30,44,11,38]],[7,13,44,23,[[9,15],[26],[40]],"006eeac06fd50507fbfed6fd07bd3d5410503fd06d02bbab9",[],[],13,-1,[22,25],19,0,[20,10,8,23]],[7,4,14,22,[[25],[44],[35]],"2aeec000473d806b905007c02fec7d007fd77aebf93bb8190",[],[],10,-1,[3,10],36,0,[32,28,29,27]],[7,5,45,22,[[33],[47],[31]],"04806ec2fc6b7503bfebd2beb94507fdddd6ffd57d2bb3b99",[],[],9,-1,[19,36],23,0,[12,43,41,25]],[6,23,1,21,[[4],[16],[13]],"6eaeec5907fd6fc3dd2879d1007ed02ab990",[],[],12,-1,[33,5],6,0,[3,9,32,0]],[6,35,4,20,[[29],[15],[6]],"6a6ae87efff85ffbf97d3efc2907f50003b9",[],[],9,-1,[14,19],10,0,[21,8,9,33]],[7,13,0,23,[[41,33],[36],[22]],"6aae6807905d043e8138507c00056fe866d7fbbef93902028",[],[],12,-1,[35,42],30,0,[8,1,31,43]],[7,1,6,23,[[10,19],[40],[27]],"6aee6ac1077ffd28ffffd06bfb796105051546bafd2b00039",[],[],8,-1,[23,11],26,0,[13,9,12,16]],[7,42,4,22,[[46],[48],[25]],"0000600004c3d80693efd6fd05c17b6eff97c3ffbd3bbbbb9",[],[],11,-1,[20,39],45,0,[38,43,44,40]],[7,5,45,22,[[17],[26],[40]],"4406aa07ee90057bfaae1107ebd006ff3fc0f97efd2babbb9",[],[],10,-1,[39,47],14,0,[23,30,46,33]],[7,14,34,20,[[29,37],[44],[48]],"6ac06ec7ebaffd3fc03b96fbc0007d056ec7d6fffd3bbbbb9",[46,43],[],0,-1,[33,7],36,0,[22,35,21,42]],[7,35,46,19,[[8],[23,39],[37]],"2eeec4407fd7bd6fbfd057febbed7fd007d3bbeefd002bbb9",[15,28],[],0,-1,[36,40],11,0,[2,29,47,1]],[6,2,24,18,[[10,5],[14],[31]],"406eec7efffd7fff957d57ed3ffd3d03bba9",[],[9,3],0,-1,[27,17],12,0,[18,22,8,29]],[6,18,5,18,[[32],[27,35],[17]],"00402c047c056fbbed7d06bd3fefed03bbb9",[],[31,24],0,-1,[33,13],34,0,[29,16,28,26]],[7,47,2,24,[[40,38],[44],[29],[21]],"2a80000502ac047c073ed3d6d07d7ebfefd7903ffd18aabb9",[43,45],[],0,-1,[22,31],34,0,[26,27,41,15]],[7,3,41,20,[[8],[9,25],[39],[46]],"6eec0007ff90007d77eb855effc07fbbf9c7d05fed2b83ab1",[24,1],[],0,-1,[38,18],33,0,[29,15,45,17]],[7,34,44,24,[[12,17],[0],[30]],"6eee8c0757baf86fd9ad07ffc0507fb90582d000792b29010",[],[33,29],0,-1,[31,15],3,0,[5,10,11,9]],[7,41,3,22,[[39,34],[29],[0]],"6aeeaec101506d54ed03d3fb507d2fafefd0107ffd0003bb9",[],[33,48],0,-1,[46,45],26,0,[40,32,38,27]],[7,3,43,20,[[9],[15,31],[24]],"002eeec6aeffb93efbd0003fefc0007f9502effed0293bb90",[16,8],[],0,-1,[4,26],40,0,[44,22,39,30]],[7,45,5,22,[[41,19],[32],[13]],"2ac6ec0007ffbc2abfbed0007efd0007ff90007fbc0003ba9",[46,47],[],0,-1,[25,24],34,0,[18,38,48,33]],[6,23,1,17,[[27],[31],[18,15],[14]],"2eeeac07fd0507fd056fffed7fbd393ba900",[],[20,21],0,-1,[3,13],26,0,[25,30,8,7]],[6,17,2,15,[[29,22],[27],[21],[14]],"02eaac007ee902fffc2efffd07fffd03bbb9",[],[28,8],0,-1,[11,34],5,0,[32,35,3,16]],[7,35,3,22,[[37],[23,8],[14]],"6ee6c007bf91043a7c0697afd0501effe906ffbfad3b903b9",[21,7],[],0,-1,[42,16],17,0,[0,44,43,36]],[7,6,28,22,[[5,25],[9],[22]],"0006e846ecafbc6b907d93f429502f503b86d840093bab800",[4,15],[],0,-1,[33,20],12,0,[19,26,16,11]],[7,46,27,21,[[17],[25,19],[47]],"0002cc00027fd00eeffe84d5d7fc3dbff950507be103aba39",[],[48,40],0,-1,[30,11],22,0,[18,15,16,31]],[7,42,27,21,[[45,39],[11],[6]],"06c6eac453bd057fc07ed7beed381073d007e7fd003b3b900",[],[36,4],0,-1,[46,35],24,0,[32,43,28,31]],[7,43,0,24,[[21],[9],[11],[1]],"6eeeec07bfd7d07ed7bd07bbd03c50450057afd0013abba80",[],[],0,-1,[23,19],42,1,[28,16,12,38]],[7,41,6,23,[[32],[27],[24],[10]],"406eea87effd047bffbed7efbafd7bd06f9507ebfc3abbab9",[],[],0,-1,[15,20],11,1,[9,22,19,44]],[7,13,45,24,[[11],[26],[48]],"028e8ec40036bd50407a53ad07e96ffafac3dd6fdc03bb919",[],[],0,-1,[29,35],6,1,[3,46,25,36]],[7,3,45,22,[[11],[6],[26]],"006eaec6efffe87ff3d6d3fd057403d07b9003cd04002aba9",[],[],0,-1,[7,8],13,1,[22,17,18,46]],[7,47,20,21,[[25],[11],[3]],"06eeee86fffd787fffffc7bffff950397fc506c7fd103b939",[12,4],[],0,-1,[15,1],17,1,[27,41,40,16]],[7,45,4,21,[[28],[7],[16]],"6ec6eec7d7fbbd7d7d029557fe807ffd5047ffd3e913bba90",[14,36],[],0,-1,[0,6],11,1,[23,13,1,2]],[7,45,1,22,[[31],[17],[4],[2]],"6c6ec687b97ffc5007fd57c07ffd7f87fb97907d00102bba8",[],[38,39],0,-1,[26,27],10,1,[7,34,0,13]],[7,13,47,22,[[4],[17],[19],[27]],"06eeaac6fffc053bbd7ad0007d050003d05000056d002abb9",[],[48,2],0,-1,[31,16],18,1,[9,8,1,15]],[7,45,0,23,[[36],[31],[10]],"0e4402c01bdc0168c752d7ffd5057fdffed3ffefbd3bbb901",[],[],0,-1,[23,46],8,1,[34,29,30,38]],[7,14,45,24,[[0],[22],[43]],"6ee80005bc04007f76d007de7e8057ebd007fbf9002100000",[],[],0,-1,[32,18],37,1,[23,29,2,25]],[7,13,42,19,[[20],[41],[46,25]],"06804480332ddd006c7ed0e97bdd7b2d6fd3ed77fd2bbbba8",[],[],0,-1,[26,48],5,1,[37,47,36,11]],[7,3,34,21,[[31],[11],[6,20]],"2eeeeec057d7fd2bfff7940555503ef1ffc07907b92902900",[],[],0,-1,[5,40],12,1,[41,9,10,2]],[7,1,27,24,[[8],[37],[38],[25]],"02c06007efe3c07bffed47eff7f17fc57947ffbfe93abbb90",[44,23],[],0,-1,[21,47],43,1,[17,7,28,29]],[7,48,21,24,[[38],[35],[23],[14]],"24c06c06fbebbc77fbd057fd03e57f7effc5bf8ded3b903b9",[47,29],[],0,-1,[44,2],15,1,[16,40,46,22]],[7,42,5,23,[[38],[33],[27]],"02c686c2d7bafd06d400d6fbeee937d7fbc6fffd013ba93a9",[],[48,46],0,-1,[44,30],25,1,[29,43,39,45]],[7,41,44,24,[[5],[17],[35]],"6aeeeec50478797abd05550076f954abbfd7bd01bd2bb8001",[],[3,6],0,-1,[42,24],21,1,[27,43,33,20]],[7,42,47,21,[[37],[22],[30]],"2aec00006ffc0007ffd006d555003fffd0007ffd002bbbba8",[23],[44],0,-1,[10,24],32,0,[2,17,39,21]],[7,47,21,20,[[29],[23],[0]],"6eaee8457c7d057fd7fed3fffbfd07f90392ffeec003bbbb8",[46],[24],0,-1,[15,40],9,0,[31,37,4,16]],[7,45,3,22,[[35],[22],[7],[10]],"6ec2ae457fe7793df3fd56d502e9793c03d7fed40539bb189",[36],[8],0,-1,[43,12],18,0,[38,21,42,19]],[7,42,34,24,[[15],[10],[11],[19]],"2eeeec004bfc744fafbfd2febebd6bbd3ec502d0183801000",[20],[2],0,-1,[24,9],13,0,[3,25,12,26]],[7,47,1,24,[[26],[30],[28,16]],"686ae8c7a905015eeef807f9fd8857ebffc7fc03b93898031",[],[],10,-1,[34,44],15,0,[32,22,41,18]],[7,42,6,22,[[24,21],[7],[9]],"2e6eee85f7df903ffbffc77fc3f977bd0797fed0103bb1000",[],[],10,-1,[4,19],37,0,[14,44,22,8]],[7,4,21,21,[[19],[47,43],[31]],"6ac040043eed00507daec7affbfd107d07c06f3ef80bbab90",[],[],0,24,[18,10],36,0,[30,39,26,38]],[7,41,7,24,[[31,33],[21],[17]],"2ee8ea84fbeb907f210003bafc0404edded2fffffd0baabb9",[],[],0,1,[39,48],25,0,[43,36,9,5]],[7,2,43,23,[[12],[19],[41],[40]],"6aeaee8103effc0007d79006b97c06d005547d6afd3bb9039",[4],[48],0,-1,[36,30],20,0,[47,37,10,13]],[7,6,47,23,[[4],[1],[15],[25]],"46eeec47fbbbb97fac0007fafc447febfbd7ffefe93913b90",[32],[10],0,-1,[35,36],45,0,[31,17,46,9]],[7,4,34,22,[[8],[15],[18]],"6ec046c6dbcbfd3d0567d026ffbc0027d05002fbed00bbbb9",[25],[0],0,-1,[5,13],46,0,[1,47,38,12]],[7,13,45,22,[[12],[9],[32]],"006aaec005007d6afc0753bbde9d000750500057cd0001931",[39],[46],0,-1,[22,14],20,0,[19,23,17,27]],[7,34,5,24,[[25],[22],[3]],"6aaae6c5406bfc7bebffd3efbef901d07fd003ebbd002b001",[],[],10,-1,[19,13],41,0,[38,27,37,33]],[7,21,46,21,[[1],[16],[31]],"6ee6c007bfd3e87fdc07d3fffaf52bd785500596fd003bbb9",[],[],13,-1,[7,17],30,0,[14,3,33,9]],[7,43,20,23,[[28],[30],[47,27],[32]],"0004044004fc796cffbac7efd07d7f77ebd3fdfffd190bbb1",[],[],0,26,[38,15],48,0,[16,42,41,22]],[7,42,0,22,[[37],[40,25],[11],[3]],"6aee8ec4053ffd7e107a13d007d04b803d07f6eebc3bbb901",[],[],0,12,[43,6],46,0,[32,19,45,4]],[7,46,0,20,[[35],[30],[16]],"6aec00016ffeec6fbfd3d7d079057fafead7feb9053bbaaa9",[],[],0,18,[28,17],15,0,[8,24,21,10]],[7,27,42,24,[[17],[37],[23]],"000000040000047eeec057bfd7e956fbfb87d7ad003bbab80",[],[],0,36,[31,29],15,0,[46,22,14,16]],[7,14,4,22,[[44],[32],[26,10]],"0006ac006ed0506577af857f7ebc7d5ffe97f7fd5013b3938",[],[],10,-1,[9,5],17,0,[15,36,24,29]],[7,6,14,20,[[4,19],[32],[2]],"6aeaeec40507fd707eef953fbe903afd9000053400001a900",[],[],9,-1,[11,17],12,0,[26,13,5,24]],[7,28,48,20,[[30],[18],[32],[38]],"006aa28407fc00407ffa81ef7ec57bfffd53bdf56d2ab93b9",[47],[],0,-1,[22,10],17,1,[11,26,29,9]],[7,34,44,24,[[25],[8],[29],[42]],"40040047ecfaed7fbd7d57fd7ffd7e53d7157fef1033bbba8",[10,18],[],0,-1,[7,38],11,1,[15,14,20,12]],[7,13,46,21,[[10],[15,2],[42]],"6ac000035beeec4fefbbd57efc05797bfc57e96fb93bab100",[],[17,14],0,-1,[38,21],0,0,[25,28,32,44]],[7,7,34,23,[[5,18],[24],[33]],"2eae6c01f2df9c03afec106ef7d009b37d450003fd0000039",[],[10,48],0,-1,[9,30],31,0,[47,19,12,32]],[7,48,43,21,[[32],[8],[14]],"6e8668053e7d007ff8f8056905047feefcc7fffbb01abba19",[7],[18],0,-1,[30,39],33,0,[9,38,29,44]],[7,41,35,22,[[27],[11],[23]],"006c06c06fbafd2ffd05c6bd1abd7a900795002ef410293b9",[40],[33],0,-1,[15,22],3,0,[21,16,26,2]],[7,21,48,23,[[42],[36],[39,34],[31]],"04c44006fbf8007d07e807fa7fc07fef7fc6fdfd3d2bbaba9",[],[],0,32,[29,14],18,0,[26,25,7,22]],[7,3,21,22,[[12],[10,26],[16],[1]],"6eceaec757feed7fbc3fd7bbaee93d0029003000000000000",[],[],0,0,[11,9],25,0,[7,13,20,24]],[7,27,43,24,[[40],[10],[29,14]],"66aeeac3f6bd057fffbe957fbbfc7bd007d107c07d02bba99",[],[],13,-1,[13,1],38,0,[19,2,9,45]],[7,21,48,23,[[10],[43],[38,30]],"2cee86c07ffafd2ffc07d3fa9e9107ee50047fffec3bbbba9",[],[],12,-1,[2,37],46,0,[25,47,31,11]],[7,27,7,24,[[31],[45],[30]],"6e6ac007b902007ebeac03fff8bc07977fd07ed7f92bbb930",[39],[23],0,-1,[37,18],40,0,[44,17,32,14]],[7,5,21,24,[[12],[26],[45]],"0046ec048517fc7bd039510506e9507efb83effd002bb9380",[20],[39],0,-1,[8,19],25,0,[4,35,23,16]]];
const nums='①②③④⑤⑥';
function scramble(n) {
 n=(n^n>>>16)>>>0;
 n=Math.imul(n,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);
 return (n^n>>>16)>>>0;
}
function make(i,seed) {
 const bits=scramble((seed|0)^Math.imul(i+1,0x6d2b79f5));
 const [n,s,t,limit,groups,grid,sl,bl,cap,gate,tools,gas,req,stones]=DATA[2*i+(bits&1)];
 const cells=n*n;
 const transform=v=>{
  if(v===-1)return -1;
  let x=v%n,y=v/n|0;
  if(bits&2)[x,y]=[y,x];
  if(bits&4)x=n-1-x;
  if(bits&8)y=n-1-y;
  return x+n*y;
 };
 const roads=Array.from({length:cells},()=>[]),arrows=[];
 for(let a=0;a<cells;a++){
  const flags=parseInt(grid[a],16);
  [-n,1,n,-1].forEach((d,j)=>{if(flags&1<<j)roads[transform(a)].push(transform(a+d))});
 }
 roads.forEach((row,j)=>row.forEach(k=>{if(!roads[k].includes(j))arrows.push([j,k])}));
 return {i,n,start:transform(s),end:transform(t),limit,goals:groups.map(g=>g.map(transform)),roads,arrows,
 straight:sl.map(transform),bend:bl.map(transform),cap,lock:transform(gate),parts:tools.map(transform),
 oil:transform(gas),needOil:!!req,rock:stones.map(transform),art:bits>>>4};
}

const markers=(m,x)=>m.goals.findIndex(a=>a.includes(x));
const items=(m,p)=>({fuel:p.length?2+Math.ceil(p.length/4):0,
  damage:p.filter(x=>m.rock.includes(x)).length,oil:p.includes(m.oil)?2:0,
  parts:m.parts.filter(x=>p.includes(x)).length});
const fresh=m=>({v:m.start,dir:0,stage:0,turns:0,key:false,gas:false,steps:0});
function move(m,s,x) {
 const d=x-s.v;
 return {v:x,dir:d,stage:s.stage+(m.goals[s.stage]?.includes(x)?1:0),
  turns:s.turns+(s.dir&&s.dir!==d?1:0),key:s.key||m.parts.includes(x),gas:s.gas||x===m.oil,steps:s.steps+1};
}
function issue(m,s,x,visited) {
 if(!Number.isInteger(x)||x<0||x>=m.n*m.n)return '请选择图内的路口';
 if(s.v===m.end)return '已抵达终点，撤回可改线';
 if(s.steps>=m.limit)return '里程用完，撤回几步试试';
 if(visited.has(x))return '路线不能重复经过同一路口';
 if(!m.roads[s.v].includes(x))return m.roads[x].includes(s.v)?'这是单行道，请顺着箭头走':'沿道路走到相邻路口';
 if(m.straight.includes(s.v)&&x-s.v!==s.dir)return '直行桥上不能拐弯';
 if(m.bend.includes(s.v)&&x-s.v===s.dir)return '弯道路标处必须转弯';
 if(m.cap&&s.turns>=m.cap&&x-s.v!==s.dir)return '转弯次数已用完';
 if(x===m.lock&&!s.key)return '先捡扳手才能开锁';
 if(markers(m,x)>s.stage||x===m.end&&s.stage<m.goals.length)return '请先经过 '+nums[s.stage]+' 号站';
 if(x===m.end&&m.needOil&&!s.gas)return '到旗前必须捡到油桶';
 return '';
}
function trace(m,p) {
 if(!Array.isArray(p)||p.length>m.limit)return null;
 let s=fresh(m),seen=new Set([m.start]);
 for(const x of p){
  if(issue(m,s,x,seen))return null;
  s=move(m,s,x);seen.add(x);
 }
 return {s,seen};
}
const valid=(m,p)=>!!trace(m,p);
const bounds=new WeakMap();
function lowerBound(m) {
 if(bounds.has(m))return bounds.get(m);
 const d=(a,b)=>Math.abs(a%m.n-b%m.n)+Math.abs((a/m.n|0)-(b/m.n|0)),b=[];
 for(let g=m.goals.length;g>=0;g--)b[g]=m.roads.map((_,v)=>g===m.goals.length?d(v,m.end):
  Math.min(...m.goals[g].map(x=>d(v,x)+b[g+1][x])));
 bounds.set(m,b);
 return b;
}
// 只核查当前草图能否接通，并给出一格提示。绝不代画路线。
function nextStep(m,info) {
 const {s,seen}=info;
 const b=lowerBound(m);
 function search(q) {
  if(q.v===m.end)return q.v;
  if(q.steps+b[q.stage][q.v]>m.limit)return -1;
  const candidates=m.roads[q.v].filter(x=>!issue(m,q,x,seen));
  candidates.sort((x,y)=>b[q.stage][x]-b[q.stage][y]+Number(m.rock.includes(x))-Number(m.rock.includes(y)));
  for(let v of candidates){
   seen.add(v);const ok=search(move(m,q,v))!==-1;seen.delete(v);
   if(ok)return v;
  }
  return -1;
 }
 return search(s);
}
function goal(m) {
 const target=nums.slice(0,m.goals.length);
 const t=[];
 if(m.goals.some(a=>a.length>1))t.push('同号任选');
 if(m.straight.length)t.push('直须直行');
 if(m.bend.length)t.push('弯要转向');
 if(m.lock>=0)t.push('扳手开锁');
 if(m.needOil)t.push('必取油桶');
 if(m.cap)t.push('最多'+m.cap+'弯');
 if(!t.length&&m.arrows.length)t.push('箭头单行');
 if(!t.length)t.push('路口不重走');
 return (m.goals.length===1?'经':'依次')+target+'到旗 · '+t.join('、');
}
function state(m,p=[]) {
 const info=trace(m,p);
 if(!info)return {done:false,steps:0,...items(m,[]),goal:goal(m),tip:'路线无效，请重画',valid:false};
 const {s}=info,done=s.v===m.end;
 let tip;
 const dest=s.stage<m.goals.length?'下一站 '+nums[s.stage]:m.needOil&&!s.gas?'先去取油桶':'下一站 橙旗';
 const rule=m.cap?'已转 '+s.turns+'/'+m.cap+' 弯':m.straight.includes(s.v)?'此处直行':
 m.bend.includes(s.v)?'此处转弯':m.arrows.length?'箭头单行':'余 '+(m.limit-p.length)+' 步';
 if(done)tip='路线已接通，可以发车';
 else if(!p.length&&m.i===0)tip='从房车旁的亮点开始，点按或滑动';
 else if(nextStep(m,info)===-1)tip='这条路无法接通，试着撤回';
 else tip=dest+' · '+rule;
 return {done,steps:p.length,...items(m,p),goal:goal(m),tip,turns:s.turns,stage:s.stage,valid:true};
}
function hint(m,p=[]) {
 let q=p.slice(),info=trace(m,q);
 if(!info)return '请重新规划路线';
 if(info.s.v===m.end)return '路线已接通，可以发车';
 let x=nextStep(m,info);
 while(x<0&&q.length){
  q.pop();info=trace(m,q);x=nextStep(m,info);
 }
 if(x<0)return '请先重画路线';
 const dir=({[-m.n]:'上',[m.n]:'下','1':'右','-1':'左'})[x-info.s.v];
 return (q.length===p.length?'试着':'先撤回 '+(p.length-q.length)+' 步，再')+'往'+dir+'走一格';
}


const coord=(m,i)=>[(i%m.n+.5)*64,((i/m.n|0)+.5)*64];
const seasons=[
 ['#f5e9c7','#d4dcae','#93ad79','#679677','#8fc4bc'],
 ['#f4e3c4','#e5cda3','#c29e69','#80986f','#8dbeb7'],
 ['#f3e6c9','#ced5a3','#7aaa81','#608c70','#91c7bc'],
 ['#f0e9d3','#c0dac4','#7aa698','#577e73','#76b8ba'],
 ['#fae8c4','#e5cf9f','#bb9860','#8c9d66','#86bcaf'],
 ['#f3ebd4','#cedab1','#84a480','#5a8778','#98bfb9'],
 ['#f2e4bf','#dac796','#ab9a64','#6b9270','#7eb5b2'],
 ['#f1e9d2','#bfd5bd','#6e9883','#5e8679','#81b8b6'],
 ['#f3e7cf','#dfc495','#bc8c5b','#8d9968','#92bbb6'],
 ['#eeecdc','#cfddd1','#84a297','#598779','#80b4bc'],
 ['#f5ead2','#d1d9b6','#8eaa86','#5c8370','#7db9b9'],
 ['#f3e8cb','#c6dabb','#699c86','#527869','#7dbec1']
];
function disk(r,fill,stroke='none',width=1) {
 return `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}
const at=(x,y,s,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const point=(m,i,s,k=1)=>at(...coord(m,i),s,k);
const badge=(txt,c,sz=19)=>`<text y="1" fill="${c}" text-anchor="middle" dominant-baseline="central" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-weight="900" font-size="${sz}">${txt}</text>`;
function landscape(m) {
 let W=m.n*64,b=m.art;
 const random=()=>{b=scramble(b+7769);return b/4294967296};
 const [paper,meadow,mid,pine,water]=seasons[m.i>>3];
 const tri=`<path d="M-1 6h2v7h-2Z" fill="#82795c"/><path d="M0-15l7 14H4l6 10h-20l6-10h-3Z" fill="${pine}"/><path d="M0-15l-7 14h3l-6 10H0Z" fill="${mid}"/>`;
 const copse=at(-9,5,tri,.74)+at(10,5,tri,.86)+at(0,-2,tri,1.1);
 const peak=`<path d="M-23 12L-6-15L1-3L8-10L23 12Z" fill="${mid}"/><path d="M-6-15V12H9ZM8-10L23 12H8Z" fill="${pine}"/><path d="M-13-4L-6-15L1-3L-6-7ZM4-3L8-10L13-3L8-5Z" fill="#fff8da"/>`;
 const huts=`<path d="M-12 1H4V13H-12Z M5-6H16V3H5Z" fill="#f9f2d5" stroke="#867d60" stroke-width="1.3"/><path d="M-15 1L-4-8L7 1Z M2-6L10-13L19-6Z" fill="#c37757"/><path d="M-7 6H-3V13H-7ZM9-3H12V1H9Z" fill="#8c8667"/>`;
 const relief=[tri,copse,peak,huts];
 let s=`<rect width="${W}" height="${W}" fill="${paper}"/>`;
 // Irregular elevation rings and engraved contours, using the map's stable seed.
 for(let j=0;j<m.n+4;j++){
  let x=Math.floor(random()*W),y=Math.floor(random()*W),rad=34+random()*50;
  let pts=Array.from({length:12},(_,k)=>{
   const a=Math.PI*k/6,r=rad*(.6+random()*.73);
   return [Math.round(r*Math.cos(a)),Math.round(r*.8*Math.sin(a))];
  });
  let line='';
  pts.forEach(([u,v],k)=>{
   const [u2,v2]=pts[(k+1)%12];
   line+=`Q${u} ${v} ${(u+u2)/2} ${(v+v2)/2}`;
  });
  line=`M${(pts[11][0]+pts[0][0])/2} ${(pts[11][1]+pts[0][1])/2}${line}Z`;
  const p=`<path d="${line}" fill="${meadow}" stroke="${mid}" stroke-width="1.15"/>`;
  s+=`<g opacity=".36">${at(x,y,p,1.18)}${at(x,y,p,.93)}${at(x,y,p,.65)}</g>`;
 }
 const start=Math.round((.13+random()*.7)*W),end=Math.round((.13+random()*.7)*W);
 const river=`M${start} -10 C${start+80} ${W*.27},${end-98} ${W*.38},${end} ${W*.66} S${end-20} ${W*.93},${end+15} ${W+16}`;
 s+=`<g fill="none" transform="rotate(${90*(m.art%4)} ${W/2} ${W/2})"><path d="${river}" stroke="#f9f3db" stroke-width="22"/><path d="${river}" stroke="${water}" stroke-width="18"/><path d="${river}" stroke="#f8f4cf" stroke-dasharray="20 10 6 40" stroke-width="1.6" opacity=".68"/></g>`;
 for(let y=1;y<m.n;y++)for(let x=1;x<m.n;x++){
  const t=random();
  if(t<.24)continue;
  let glyph=relief[t<.5?0:t<.8?1:t<.91?2:3];
  s+=at(x*64+(random()-.5)*6,y*64+(random()-.5)*6,glyph,.65+random()*.25);
 }
 for(let i=0;i<m.n*m.n;i++)if(!m.roads[i].length&&!m.arrows.some(([,v])=>v===i)){
  const glyph=random()<.5?peak:copse;
  s+=point(m,i,glyph,1.12);
 }
 for(let i=0;i<85;i++){
  let x=Math.floor(random()*W),y=Math.floor(random()*W);
  s+=`<path d="M${x} ${y}l-1-3m4 3l2-4" stroke="${mid}" stroke-width="1.1" opacity=".52"/>`;
 }
 return s;
}
const van=`<g stroke-linejoin="round" stroke="#183f39" stroke-width="2.4">
 <path d="M-14-12V-18H1V-11" fill="#a57e4f"/><path d="M-22 8V-8Q-22-13-17-13H9L20-2V11H-19Z" fill="#fff4d5"/>
 <path d="M-22 0H20V11H-22Z" fill="#f66a32"/><path d="M-17-9H-8V-3H-17ZM-4-9H2V-3H-4ZM7-9H10L16-3H7Z" fill="#265e5c" stroke="none"/>
 <path d="M-22 6H-17M16 6H21" stroke="#fff2c7"/><path d="M-2 0V11" stroke="#a74328" stroke-width="1.6"/>
 <circle cx="-12" cy="11" r="5" fill="#183f39"/><circle cx="11" cy="11" r="5" fill="#183f39"/>
 <circle cx="-12" cy="11" r="2.4" fill="#eadcb1" stroke="none"/><circle cx="11" cy="11" r="2.4" fill="#eadcb1" stroke="none"/></g>`;
const flag=`<path d="M-8 14V-17M-15 14H2" fill="none" stroke="#183f39" stroke-width="4.5" stroke-linecap="round"/><path d="M-6-17L18-10L-6 0Z" stroke="#ad3e25" stroke-width="1.7" fill="#fa6634"/>`;
const oil=`<g stroke="#8d3723" stroke-width="1.8" stroke-linejoin="round"><path d="M-8-11L-4-16H9V-10M-12-8L-15-12L-10-16L-7-12" fill="none" stroke-width="3.5"/><path d="M-12-6L-6-11H10Q13-11 13-8V12Q13 15 10 15H-9Q-12 15-12 12Z" fill="#ed632e"/><path d="M0-7C-2-3-6 1-6 5A6 6 0 0 0 6 5C6 1 2-3 0-7" fill="#fff4d9" stroke="none"/></g>`;
const wrench=`<path d="M-13 7L-2-3A9 9 0 0 1 9-14L3-8L8-3L14-9A9 9 0 0 1 3 2L-7 13A4.3 4.3 0 0 1-13 7Z" fill="#3f7b84" stroke="#163e41" stroke-width="1.8"/><circle cx="-10" cy="10" r="1.8" fill="#faefd2"/>`;
const stone=`<path d="M-3-14Q0-19 3-14L17 10Q19 14 14 14H-14Q-19 14-17 10Z" stroke="#874429" stroke-width="2.2" fill="#ffc349"/><path d="M-11 9L-5-3L2-5L5 2L1 9ZM3 9L7 2L12 9Z" fill="#704731"/><path d="M-11 9L-5-3L2-5L-3 1Z" fill="#a4673f"/>`;
const lock=`<path d="M-8-3V-8A8 8 0 0 1 8-8V-3" fill="none" stroke="#643f28" stroke-width="4"/><rect x="-13" y="-4" width="26" height="20" rx="4" fill="#e9aa44" stroke="#643f28" stroke-width="2"/><path d="M0 2V9" stroke="#643f28" stroke-width="4" stroke-linecap="round"/>`;
function symbol(m,v,s,seen) {
 const ring=disk(19.5,'#fff4d8','#39564b',2);
 if(v===m.start)return [disk(24,'#fff4d8','#245649',2)+van,'房车起点'];
 if(v===m.end)return [disk(21,'#fff4d8','#c75f32',2.6)+flag,'橙旗终点'];
 const goal=markers(m,v);
 if(goal>=0){
  const active=goal===s.stage,done=goal<s.stage;
  const color=done?'#647e66':active?'#eb6334':'#194d44';
  return [disk(19,'#fff5d9',color,2.2)+disk(15.5,color)+badge(done?'✓':goal+1,'#fff9e2',22),`第${goal+1}站${done?'（已经过）':''}`];
 }
 if(v===m.oil)return [ring+oil,'油桶，补油2'];
 if(m.parts.includes(v))return [ring+wrench,'扳手，零件1'];
 if(m.rock.includes(v))return [disk(20,'#fff4d8')+stone,'碎石，车损1'];
 if(m.straight.includes(v)||m.bend.includes(v)){
  const st=m.straight.includes(v);
  return [`<rect x="-17" y="-17" width="34" height="34" rx="6" fill="#456975" stroke="#fff8dd" stroke-width="3"/>`+badge(st?'直':'弯','#fffae3',21),st?'直行桥，不能转弯':'弯道，必须转弯'];
 }
 if(v===m.lock)return [ring+lock,'上锁的路口，需先取扳手'];
 return ['',seen.has(v)?'已走过的路口':'普通路口'];
}
const paperCache=new Map();
function base(m) {
 const key=m.i+'-'+m.art+'-'+m.start;
 if(paperCache.has(key))return paperCache.get(key);
 let roads='',arrows='';
 m.roads.forEach((row,v)=>row.forEach(x=>{
  const a=coord(m,v),b=coord(m,x);
  const one=!m.roads[x].includes(v);
  if(v<x||one)roads+=`M${a.join(' ')}L${b.join(' ')}`;
  if(one){
   const dir=x-v===1?0:x-v===-1?180:x>v?90:-90;
   arrows+=`<g transform="translate(${(a[0]+b[0])/2} ${(a[1]+b[1])/2}) rotate(${dir})"><path d="M-4-7L4 0L-4 7" stroke="#203d39" stroke-width="7" fill="none"/><path d="M-4-7L4 0L-4 7" stroke="#fff0bf" stroke-width="3.4" fill="none"/></g>`;
  }
 }));
 const ink=landscape(m)+`<g fill="none" stroke-linecap="round"><path d="${roads}" stroke="#fff7de" stroke-width="16"/><path d="${roads}" stroke="#42685b" stroke-width="11.5"/><path d="${roads}" stroke="#e9e9c7" stroke-width="1.7" stroke-dasharray="6 5"/></g>`;
 if(paperCache.size>3)paperCache.clear();
 paperCache.set(key,[ink,arrows]);
 return [ink,arrows];
}
function render(m,p=[]) {
 const {s,seen}=trace(m,p)||trace(m,[]),W=m.n*64,[ink,arrows]=base(m);
 let route='',stops='',buttons='';
 if(p.length){
  let line=[m.start,...p].map(v=>coord(m,v).join(',')).join(' ');
  route=`<g stroke-linejoin="round" stroke-linecap="round" fill="none"><polyline points="${line}" stroke="#a83e25" stroke-width="13"/><polyline points="${line}" stroke="#f7783e" stroke-width="9"/></g>`;
 }
 for(let x=0;x<m.n*m.n;x++){
  const road=m.roads[x].length||m.arrows.some(([,v])=>x===v);
  if(!road)continue;
  const [icon,name]=symbol(m,x,s,seen),past=seen.has(x),curr=s.v===x,bright=curr||!issue(m,s,x,seen);
  let shape=icon;
  if(!shape)shape=past?disk(6,'#ffefd2','#c0532e',3):bright?disk(11,'#ffdd64','#204d43',3)+disk(4,'#265143'):disk(6.5,'#f8f0cd','#345b50',3);
  if(curr)shape=disk(icon?27:15,'#ffcc5e','#ae4527',3)+shape;
  else if(bright&&icon)shape=disk(25,'#ffda51','#325346',2)+shape;
  else if(past&&icon&&x!==m.start&&markers(m,x)<0)shape=shape+at(13,12,disk(9,'#e15d2c','#fff3ce',2)+badge('✓','#fff8d4',13));
  stops+=point(m,x,shape);
  const pos=`${(x/m.n|0)+1}行${x%m.n+1}列·${name}${curr?'·当前位置':bright?'·可前往':''}`;
  buttons+=`<button class="rd-node" data-cell="${x}" type="button" aria-label="${pos}" style="grid-area:${(x/m.n|0)+1}/${x%m.n+1}"></button>`;
 }
 return `<div class="rd-map" role="group" aria-label="路线图，点相邻路口或滑动连线" style="--rd-n:${m.n}"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" preserveAspectRatio="none" width="${W}" height="${W}">${ink}${route}${arrows}${stops}<rect x="4" y="4" width="${W-8}" height="${W-8}" rx="10" fill="none" stroke="#816e43" stroke-width="1.2" opacity=".42"/></svg>${buttons}<span class="rd-alert" role="status" hidden></span></div>`;
}



let active=null,drag=null,watching=false;
function flash(el,msg) {
 const box=el.querySelector('.rd-alert');
 if(!box)return;
 box.textContent=msg;box.hidden=false;
 clearTimeout(box.rdTimer);box.rdTimer=setTimeout(()=>{box.hidden=true},1450);
}
function attempt(b,v,quiet=false) {
 const {m,p,el,send}=b,t=trace(m,p);
 if(!t)return false;
 const {s,seen}=t;
 if(v===s.v)return true;
 if(p.length&&v===(p.length>1?p[p.length-2]:m.start)){
  send(p.slice(0,-1));return true;
 }
 const problem=issue(m,s,v,seen);
 if(problem){if(!quiet)flash(el,problem);return false}
 send([...p,v]);return true;
}
function track(ev) {
 if(!drag||ev.pointerId!==drag.id||!active||!active.el.isConnected||active.m.i!==drag.index)return;
 if(ev.cancelable)ev.preventDefault();
 const {m,el}=active,r=el.getBoundingClientRect(),n=m.n;
 const a=(ev.clientX-r.left)*n/r.width,b=(ev.clientY-r.top)*n/r.height;
 const x=Math.floor(a),y=Math.floor(b);
 if(x<0||x>=n||y<0||y>=n||Math.abs(a-x-.5)>.45||Math.abs(b-y-.5)>.45)return;
 const dest=y*n+x;
 if(dest===drag.last)return;
 const source=active.p.at(-1)??m.start;
 const vx=source%n,vy=source/n|0;
 if(vx!==x&&vy!==y)return;
 const step=vx===x?Math.sign(y-vy)*n:Math.sign(x-vx);
 drag.last=dest;
 if(!step)return;
 for(let u=source+step;;u+=step){
  if(!attempt(active,u,true)||u===dest||!active.el.isConnected)break;
 }
}
function stop(ev){if(drag&&ev.pointerId===drag.id)drag=null}
function bind(host,m,p,send) {
 const el=host.matches('.rd-map')?host:host.querySelector('.rd-map');
 if(!el)return;
 const b=active={el,m,p,send};
 const cell=ev=>ev.target.closest('[data-cell]');
 el.onpointerdown=ev=>{
  const target=cell(ev);
  if(!target||ev.button!==0||ev.isPrimary===false)return;
  ev.preventDefault();ev.stopPropagation();
  active=b;
  const v=Number(target.dataset.cell);
  drag=attempt(b,v)?{id:ev.pointerId,last:v,index:m.i}:null;
 };
 el.onclick=ev=>{
  ev.stopPropagation();ev.preventDefault();
  const target=cell(ev);
  if(target&&ev.detail===0){
   const v=Number(target.dataset.cell);
   if(attempt(b,v)&&ev.isTrusted)active.el.querySelector('[data-cell="'+v+'"]')?.focus({preventScroll:true});
  }
 };
 if(!watching){
  document.addEventListener('pointermove',track,{passive:false,capture:true});
  document.addEventListener('pointerup',stop,true);
  document.addEventListener('pointercancel',stop,true);
  window.addEventListener('blur',()=>{drag=null});
  watching=true;
 }
}
globalThis.Roads={make,state,render,bind,hint,valid};
})();

